/**
 * VIBEHUB SERVICE LAYER
 * Supabase-powered services for production.
 */

// FIXED: Import createClient normally — Vite bundles this from node_modules
import { createClient } from '@supabase/supabase-js';
import {
    createResilientFetch,
    createHealthProbe,
    supabaseStatus,
    publicCache,
    postDraft,
    isNetworkError
} from './resilience.js';

// FIXED: Standard Vite env var pattern
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase env vars missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to GitHub Actions secrets.');
}

// All Supabase traffic goes through a resilient fetch wrapper so a paused or
// unreachable project is detected once, globally, instead of failing each call.
export const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { fetch: createResilientFetch() }
});

// Wire the availability probe the status manager uses for reconnect attempts.
supabaseStatus.registerProbe(createHealthProbe({ url: supabaseUrl, anonKey: supabaseAnonKey }));

// Re-export so the UI layer has a single import point.
export { supabaseStatus, publicCache, postDraft, isNetworkError };

/**
 * One-shot availability check. Called once at boot and whenever a request
 * fails; it is not a polling loop.
 */
export async function checkSupabaseHealth() {
    return supabaseStatus.probeNow();
}

/**
 * Error shape thrown when a write could not be confirmed by Supabase.
 * The UI uses `code` to show an accurate message instead of a raw stack trace.
 */
export class UnconfirmedWriteError extends Error {
    constructor(message, cause) {
        super(message);
        this.name = 'UnconfirmedWriteError';
        this.code = 'WRITE_NOT_CONFIRMED';
        this.cause = cause;
    }
}

// --- VALIDATION HELPERS ---
export function validateEmail(email) {
    if (!email || !email.trim()) return { valid: false, error: 'Email is required' };
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!re.test(email.trim())) return { valid: false, error: 'Please enter a valid email address' };
    return { valid: true, error: null };
}

export function validateUsername(username) {
    if (!username || !username.trim()) return { valid: false, error: 'Username is required' };
    if (username.length < 3) return { valid: false, error: 'Username must be at least 3 characters' };
    if (username.length > 20) return { valid: false, error: 'Username must be 20 characters or less' };
    if (!/^[a-zA-Z]/.test(username)) return { valid: false, error: 'Username must start with a letter' };
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(username)) return { valid: false, error: 'Username can only contain letters, numbers, and underscores' };
    return { valid: true, error: null };
}

export function validatePassword(password) {
    if (!password) return { valid: false, error: 'Password is required' };
    if (password.length < 8) return { valid: false, error: 'Password must be at least 8 characters' };
    if (!/[A-Z]/.test(password)) return { valid: false, error: 'Password needs at least one uppercase letter' };
    if (!/[a-z]/.test(password)) return { valid: false, error: 'Password needs at least one lowercase letter' };
    if (!/[0-9]/.test(password)) return { valid: false, error: 'Password needs at least one number' };
    return { valid: true, error: null };
}

// --- AUTH SERVICE ---
export class AuthService {
    constructor() {
        this.user = null;
        this.initializeAuthListener();
    }

    initializeAuthListener() {
        supabaseClient.auth.onAuthStateChange((event, session) => {
            if (session) {
                this.user = session.user;
            } else {
                this.user = null;
                localStorage.removeItem('vibehub_user');
            }
        });
    }

    async checkSession() {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (session) {
            this.user = session.user;
            // FIXED: Always load the full profile (with role) from users table
            const profile = await this.getFullProfile(session.user);
            return profile;
        }
        return null;
    }

    async login(email, password) {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) throw error;

        this.user = data.user;

        // FIXED: ensureProfileExists now returns the full profile object
        const profile = await this.ensureProfileExists(data.user);
        return profile;
    }

    async signUp(email, password, fullName, username = null) {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName, username: username || email.split('@')[0] } }
        });
        if (error) throw error;
        
        // Auto-create profile after signup
        if (data.user) {
            await this.ensureProfileExists(data.user);
        }
        
        return data;
    }

    async checkUsernameAvailable(username) {
        try {
            const { data } = await supabaseClient
                .from('users')
                .select('id')
                .ilike('username', username)
                .single();
            return !data; // true if no row found (available)
        } catch {
            return true; // on error, allow and let signup handle duplicates
        }
    }

    async logout() {
        try {
            await supabaseClient.auth.signOut();
        } catch (err) {
            console.warn('signOut error (forcing local cleanup):', err);
        } finally {
            this.user = null;
            localStorage.removeItem('vibehub_user');
        }
    }

    // FIXED: Now returns the full profile object (including role from users table)
    // Previously returned undefined, causing State.user to always be the raw auth user
    async ensureProfileExists(authUser) {
        try {
            // Try to fetch existing profile
            const { data: existingProfile, error: fetchError } = await supabaseClient
                .from('users')
                .select('id, username, name, avatar_url, bio, email, role, created_at, verified')
                .eq('id', authUser.id)
                .single();

            if (existingProfile) {
                // Profile found — return it merged with auth user data
                return this.mergeAuthAndProfile(authUser, existingProfile);
            }

             // No profile — create one
             const emailPrefix = authUser.email ? authUser.email.split('@')[0] : 'user';
             const newProfile = {
                 id: authUser.id,
                 clerk_id: authUser.id,
                 username: emailPrefix.replace(/[^a-zA-Z0-9_]/g, '_'),
                 name: authUser.user_metadata?.full_name || emailPrefix,
                 avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + authUser.id,
                 email: authUser.email,
                 role: authUser.email === 'yamasseetechnology@gmail.com' ? 'admin' : 'user'
             };

            const { data: inserted, error: insertError } = await supabaseClient
                .from('users')
                .insert(newProfile)
                .select('id, username, name, avatar_url, bio, email, role, created_at, verified')
                .single();

            if (insertError) {
                console.error('Profile insert error:', insertError);
                // Insert failed (likely duplicate) — try fetching again
                const { data: retryProfile } = await supabaseClient
                    .from('users')
                    .select('id, username, name, avatar_url, bio, email, role, created_at, verified')
                    .eq('id', authUser.id)
                    .single();
                if (retryProfile) return this.mergeAuthAndProfile(authUser, retryProfile);
            }

            return this.mergeAuthAndProfile(authUser, inserted || newProfile);
         } catch (err) {
             console.error('ensureProfileExists error:', err);
             // Fallback: return auth user with a default role
             const emailPrefix = authUser.email ? authUser.email.split('@')[0] : 'user';
             return {
                 ...authUser,
                 role: authUser.email === 'yamasseetechnology@gmail.com' ? 'admin' : 'user',
                 username: emailPrefix || 'user',
                 name: authUser.user_metadata?.full_name || emailPrefix || 'User',
                 avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + authUser.id
             };
         }
    }

     // FIXED: Loads full profile from users table (for session restore on refresh)
     async getFullProfile(authUser) {
         try {
             const { data: profile } = await supabaseClient
                 .from('users')
                 .select('id, username, name, avatar_url, bio, email, role, created_at, verified')
                 .eq('id', authUser.id)
                 .single();
 
             if (profile) return this.mergeAuthAndProfile(authUser, profile);
         } catch (err) {
             console.warn('Could not load profile, using auth user:', err);
         }
         // Fallback
         const emailPrefix = authUser.email ? authUser.email.split('@')[0] : 'user';
         return {
             ...authUser,
             role: authUser.email === 'yamasseetechnology@gmail.com' ? 'admin' : 'user',
             username: emailPrefix || 'user',
             name: authUser.user_metadata?.full_name || emailPrefix || 'User',
             avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + authUser.id
         };
     }

     // Utility: merge Supabase auth user with profile row into one clean object
     mergeAuthAndProfile(authUser, profile) {
         const emailPrefix = authUser.email ? authUser.email.split('@')[0] : null;
         return {
             id: authUser.id,
             email: authUser.email,
             role: profile.role || 'user',            // role from users table
             username: profile.username || emailPrefix || 'user',
             name: profile.name || authUser.user_metadata?.full_name || profile.username || emailPrefix || 'User',
             avatar_url: profile.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + authUser.id,
             bio: profile.bio || '',
             verified: profile.verified || false,
             created_at: profile.created_at || authUser.created_at,
             // Keep original auth fields accessible
             user_metadata: authUser.user_metadata
         };
     }
}

// --- DATA SERVICE (Posts, Communities, Marketplace) ---
export class DataService {

    get supabase() { return supabaseClient; }

    async addPost(postObj) {
        try {
            let mediaUrl = null;
            let mediaType = 'none';

            if (postObj.mediaFile) {
                const fileExt = postObj.mediaFile.name.split('.').pop().toLowerCase();
                const filePath = `posts/${postObj.userId}/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

                const { error: uploadError } = await supabaseClient.storage
                    .from('post-media')
                    .upload(filePath, postObj.mediaFile);

                if (uploadError) throw uploadError;

                const { data: publicUrlData } = supabaseClient.storage
                    .from('post-media')
                    .getPublicUrl(filePath);

                mediaUrl = publicUrlData.publicUrl;
                mediaType = postObj.mediaFile.type.startsWith('video/') ? 'video' : 'image';
            }

            const { data: postData, error: postError } = await supabaseClient
                .from('posts')
                .insert({
                    user_id: postObj.userId,
                    text: postObj.content,
                    media_url: mediaUrl,
                    media_type: mediaType,
                    username: postObj.handle,
                    tags: postObj.tags || []
                })
                .select(`*, users (id, username, name, avatar_url, verified)`)
                .single();

            if (postError) throw postError;

            // A post is only reported as published when Supabase echoes the row
            // back. A silent/partial response is treated as an unconfirmed write.
            if (!postData || !postData.id) {
                throw new UnconfirmedWriteError('Supabase did not confirm the new post.');
            }

            // The cached feed is now outdated — drop it so the next read is live.
            publicCache.clear('feed');
            publicCache.clear('trending');

            return this.formatPost(postData);
        } catch (error) {
            console.error('Error adding post:', error);
            // Tag availability problems so callers can offer a retry/draft path.
            if (isNetworkError(error) && !error.code) {
                error.isAvailabilityFailure = true;
            }
            throw error;
        }
    }

    async getPostsRaw(limit = 20) {
        // Debug: Get raw posts without join
        const { data, error, count } = await supabaseClient
            .from('posts')
            .select('*', { count: 'exact' })
            .order('created_at', { ascending: false })
            .limit(limit);
        
        console.log('Raw posts (no join):', count, data?.map(p => ({ id: p.id, user_id: p.user_id, text: p.text?.substring(0, 30) })));
        return data || [];
    }
    
    async getPosts(tab = 'all', communityId = null, limit = 50, offset = 0) {
        try {
            // Get posts with user join
            let query = supabaseClient
                .from('posts')
                .select(`*, users (id, username, name, avatar_url, verified, role)`)
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);

            const { data: posts, error } = await query;
            
            if (error) {
                console.error('Error with joined query:', error);
                return this.getCachedFeed('feed');
            }

            if (!posts || posts.length === 0) {
                // A genuinely empty feed is still a successful read.
                publicCache.set('feed', []);
                return [];
            }
            
            // Filter out posts without valid user link
            let validPosts = posts.filter(p => p.users && p.users.id);
            
            // Engagement-based sorting algorithm
            // Score = (reactions * 2) + (comments * 3) + (recency bonus)
            const now = new Date();
            validPosts = validPosts.map(post => {
                let engagementScore = 0;
                
                // Count reactions
                if (post.reactions && typeof post.reactions === 'object') {
                    Object.values(post.reactions).forEach(arr => {
                        if (Array.isArray(arr)) engagementScore += arr.length;
                    });
                }
                
                // Recency bonus (newer posts get boost)
                const postTime = new Date(post.created_at);
                const hoursAgo = (now - postTime) / (1000 * 60 * 60);
                if (hoursAgo < 1) engagementScore += 50;
                else if (hoursAgo < 6) engagementScore += 30;
                else if (hoursAgo < 24) engagementScore += 15;
                else if (hoursAgo < 72) engagementScore += 5;
                
                return { ...post, engagementScore };
            });
            
            // Sort by engagement score (highest first)
            validPosts.sort((a, b) => b.engagementScore - a.engagementScore);

            const formatted = validPosts.map(post => this.formatPost(post));

            // Cache public feed content so the app stays browsable during an
            // outage. Never contains private data.
            publicCache.set('feed', formatted);

            return formatted;
        } catch (error) {
            console.error('Error getting posts:', error);
            return this.getCachedFeed('feed');
        }
    }

    /**
     * Read-only fallback for public feed content. Falls back to the last
     * successfully loaded public posts (marked as cached) so the feed stays
     * usable when Supabase is paused or unreachable.
     */
    getCachedFeed(key = 'feed') {
        const cached = publicCache.get(key);
        if (!cached || !Array.isArray(cached.data) || cached.data.length === 0) return [];

        console.warn(`[VibeHub] Serving cached public ${key} (age ${Math.round(cached.ageMs / 60000)}m).`);
        return cached.data.map(post => ({ ...post, _fromCache: true, _cachedAt: cached.ts, _cacheStale: cached.stale }));
    }

    async getComments(postId, parentId = null, limit = 50, offset = 0) {
        try {
            let query = supabaseClient
                .from('comments')
                .select(`*, users!inner (id, username, name, avatar_url)`)
                .eq('post_id', postId)
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);
            
            // If parentId is null, get top-level comments
            // If parentId is provided, get replies to that comment
            if (parentId === null) {
                query = query.is('parent_id', null);
            } else {
                query = query.eq('parent_id', parentId);
            }

            const { data: comments, error } = await query;

            if (error) throw error;
            
            // For each top-level comment, fetch its replies
            if (parentId === null && comments) {
                for (let comment of comments) {
                    const replies = await this.getComments(postId, comment.id, 20, 0);
                    comment.replies = replies || [];
                }
            }
            
            return comments || [];
        } catch (error) {
            console.error('Error getting comments:', error);
            return [];
        }
    }

    async addComment(postId, userId, content, mediaFile = null, parentId = null) {
        try {
            let mediaUrl = null;

            if (mediaFile) {
                const fileExt = mediaFile.name.split('.').pop().toLowerCase();
                const filePath = `comments/${postId}/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

                const { error: uploadError } = await supabaseClient.storage
                    .from('comment-media')
                    .upload(filePath, mediaFile);

                if (uploadError) throw uploadError;
                const { data: publicUrlData } = supabaseClient.storage
                    .from('comment-media')
                    .getPublicUrl(filePath);
                mediaUrl = publicUrlData.publicUrl;
            }

            const { data: commentData, error } = await supabaseClient
                .from('comments')
                .insert({
                    post_id: postId,
                    user_id: userId,
                    text: content,
                    audio_url: mediaUrl,
                    parent_id: parentId || null
                })
                .select(`*, users!inner (id, username, name, avatar_url)`)
                .single();

            if (error) throw error;
            return commentData;
        } catch (error) {
            console.error('Error adding comment:', error);
            throw error;
        }
    }

    async getCommunities() {
        try {
            // First try with join, if that fails, get raw
            const { data: communities, error } = await supabaseClient
                .from('channels')
                .select('*')
                .order('name');

            if (error) {
                console.error('Error getting communities:', error);
                return [];
            }
            return communities || [];
        } catch (error) {
            console.error('Error getting communities:', error);
            return [];
        }
    }

    async getCommunityDetails(communityId) {
        try {
            const { data: community, error } = await supabaseClient
                .from('channels')
                .select('*')
                .eq('id', communityId)
                .single();

            if (error) throw error;

            const { data: members } = await supabaseClient
                .from('community_members')
                .select('*, user:user_id(id, username, name, avatar_url)')
                .eq('community_id', communityId);

            const { data: posts } = await supabaseClient
                .from('community_posts')
                .select('*, user:user_id(id, username, name, avatar_url)')
                .eq('community_id', communityId)
                .order('created_at', { ascending: false });

            return {
                ...community,
                memberCount: members?.length || 0,
                members: members || [],
                posts: posts || []
            };
        } catch (error) {
            console.error('Error getting community details:', error);
            return null;
        }
    }

    async joinCommunity(communityId, userId) {
        try {
            const { error } = await supabaseClient
                .from('community_members')
                .insert({ community_id: communityId, user_id: userId });

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error joining community:', error);
            throw error;
        }
    }

    async leaveCommunity(communityId, userId) {
        try {
            const { error } = await supabaseClient
                .from('community_members')
                .delete()
                .eq('community_id', communityId)
                .eq('user_id', userId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error leaving community:', error);
            throw error;
        }
    }

    async isCommunityMember(communityId, userId) {
        try {
            const { data, error } = await supabaseClient
                .from('community_members')
                .select('id')
                .eq('community_id', communityId)
                .eq('user_id', userId)
                .single();

            return !!data;
        } catch (error) {
            return false;
        }
    }

    async postToCommunity(communityId, userId, content) {
        try {
            const { data, error } = await supabaseClient
                .from('community_posts')
                .insert({
                    community_id: communityId,
                    user_id: userId,
                    content
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error posting to community:', error);
            throw error;
        }
    }

    async getMarketplace() {
        try {
            const { data: marketplace, error } = await supabaseClient
                .from('marketplace')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return marketplace || [];
        } catch (error) {
            console.error('Error getting marketplace:', error);
            return [];
        }
    }

    formatPost(post) {
        if (!post) return null;
        const reactionCounts = {};
        if (post.reactions && typeof post.reactions === 'object') {
            Object.keys(post.reactions).forEach(type => {
                reactionCounts[type] = Array.isArray(post.reactions[type])
                    ? post.reactions[type].length
                    : (Number(post.reactions[type]) || 0);
            });
        }

        return {
            id: post.id,
            userId: post.user_id,
            displayName: post.users?.name || post.username || 'Unknown User',
            handle: post.users?.username || post.username || 'user',
            avatar: post.users?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + post.user_id,
            content: post.text || '',
            // FIXED: Use exact media_url from DB — no random images
            media: post.media_url || null,
            type: post.media_type || 'none',
            engagement: (post.comment_count || 0) + Object.values(reactionCounts).reduce((a, b) => a + b, 0),
            reactions: reactionCounts,
            comments: [],
            timestamp: this.formatTimestamp(post.created_at),
            isSponsored: false,
            tab: post.mood || 'all',
            hashtag: post.tags?.[0] || null,
        };
    }

    formatTimestamp(isoString) {
        if (!isoString) return '';
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    }

    // Toggle reaction on a post
    async toggleReaction(postId, userId, type) {
        try {
            const { data: post, error: fetchError } = await supabaseClient
                .from('posts')
                .select('reactions')
                .eq('id', postId)
                .single();

            if (fetchError) throw fetchError;

            const reactions = post?.reactions || {};
            
            if (!Array.isArray(reactions[type])) {
                reactions[type] = [];
            }

            const typeArr = [...reactions[type]];
            const userIdx = typeArr.indexOf(userId);

            if (userIdx > -1) {
                typeArr.splice(userIdx, 1);
            } else {
                typeArr.push(userId);
            }

            reactions[type] = typeArr;

            const { error: updateError } = await supabaseClient
                .from('posts')
                .update({ reactions })
                .eq('id', postId);

            if (updateError) throw updateError;

            return { added: userIdx === -1, count: typeArr.length };
        } catch (error) {
            console.error('Error toggling reaction:', error);
            throw error;
        }
    }

    // Get reactions for a post
    async getReactions(postId) {
        try {
            const { data, error } = await supabaseClient
                .from('posts')
                .select('reactions')
                .eq('id', postId)
                .single();
            
            if (error) throw error;
            return data?.reactions || {};
        } catch (error) {
            console.error('Error getting reactions:', error);
            return {};
        }
    }

    // Update user profile
    async updateProfile(userId, updates) {
        try {
            const { data, error } = await supabaseClient
                .from('users')
                .update(updates)
                .eq('id', userId)
                .select('*')
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        }
    }

    // Search users
    async searchUsers(query) {
        try {
            const { data, error } = await supabaseClient
                .from('users')
                .select('id, username, name, avatar_url, bio')
                .or(`username.ilike.%${query}%,name.ilike.%${query}%`)
                .limit(20);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error searching users:', error);
            return [];
        }
    }

    // Get suggested users (not friends, not self)
    async getSuggestedUsers(userId, limit = 10) {
        try {
            const { data: friends, error: friendsError } = await supabaseClient
                .from('friends')
                .select('friend_id, user_id')
                .eq('status', 'accepted')
                .or(`user_id.eq.${userId},friend_id.eq.${userId}`);

            if (friendsError) throw friendsError;

            const friendIds = (friends || []).map(f => 
                f.user_id === userId ? f.friend_id : f.user_id
            );
            friendIds.push(userId);

            const { data, error } = await supabaseClient
                .from('users')
                .select('id, username, name, avatar_url, bio')
                .not('id', 'in', `(${friendIds.join(',')})`)
                .limit(limit);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting suggested users:', error);
            return [];
        }
    }

    // Get all users (for discovery)
    async getAllUsers(limit = 50, offset = 0) {
        try {
            const { data, error } = await supabaseClient
                .from('users')
                .select('id, username, name, avatar_url, bio, created_at')
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting all users:', error);
            return [];
        }
    }

    // Get Vibe Match suggestions
    async getVibeMatches(userId) {
        try {
            // Get users who are not friends
            const { data: friends, error: friendsError } = await supabaseClient
                .from('friends')
                .select('friend_id, user_id')
                .eq('status', 'accepted')
                .or(`user_id.eq.${userId},friend_id.eq.${userId}`);

            if (friendsError) throw friendsError;

            const friendIds = (friends || []).map(f => 
                f.user_id === userId ? f.friend_id : f.user_id
            );
            friendIds.push(userId);

            // Get suggested users (not friends, not self)
            const { data: suggestions, error } = await supabaseClient
                .from('users')
                .select('id, username, name, avatar_url, bio, vibe_signals_count')
                .not('id', 'in', `(${friendIds.join(',')})`)
                .order('vibe_signals_count', { ascending: false })
                .limit(20);

            if (error) throw error;
            
            // Add a random "vibe match %" for display
            return (suggestions || []).map(u => ({
                ...u,
                vibeMatch: Math.floor(Math.random() * 30) + 70 // 70-99%
            }));
        } catch (error) {
            console.error('Error getting vibe matches:', error);
            return [];
        }
    }

    // Get posts by user
    async getUserPosts(userId, limit = 20) {
        try {
            const { data: posts, error } = await supabaseClient
                .from('posts')
                .select(`*, users (id, username, name, avatar_url, verified)`)
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return posts?.map(post => this.formatPost(post)) || [];
        } catch (error) {
            console.error('Error getting user posts:', error);
            return [];
        }
    }

    // Subscribe to realtime posts
    subscribeToPosts(callback) {
        const subscription = supabaseClient
            .channel('posts')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, (payload) => {
                callback(payload.new);
            })
            .subscribe();

        return () => supabaseClient.removeChannel(subscription);
    }

    // Profile Statistics Methods
    async getUserPostCount(userId) {
        try {
            const { count, error } = await supabaseClient
                .from('posts')
                .select('*', { count: 'exact' })
                .eq('user_id', userId);
            
            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error('Error getting user post count:', error);
            return 0;
        }
    }

    async getUserVibeHits(userId) {
        try {
            // Get all posts by user and sum reactions
            const { data: posts, error } = await supabaseClient
                .from('posts')
                .select('reactions')
                .eq('user_id', userId);
            
            if (error) throw error;
            
            let totalReactions = 0;
            posts?.forEach(post => {
                const reactions = post.reactions || {};
                Object.values(reactions).forEach(count => {
                    totalReactions += parseInt(count) || 0;
                });
            });
            
            return totalReactions;
        } catch (error) {
            console.error('Error getting user vibe hits:', error);
            return 0;
        }
    }

    async getUserReplies(userId, limit = 50) {
        try {
            const { data: replies, error } = await supabaseClient
                .from('comments')
                .select(`
                    *,
                    post:post_id (
                        id,
                        content,
                        user_id,
                        users:user_id (name, username)
                    )
                `)
                .eq('user_id', userId)
                .not('parent_id', 'is', null)
                .order('created_at', { ascending: false })
                .limit(limit);
            
            if (error) throw error;
            
            return replies?.map(reply => ({
                id: reply.id,
                content: reply.content,
                post_id: reply.post_id,
                post_author: reply.post?.users?.name || reply.post?.users?.username || 'Unknown',
                post_preview: reply.post?.content?.substring(0, 60) + '...',
                timestamp: new Date(reply.created_at).toLocaleDateString()
            })) || [];
        } catch (error) {
            console.error('Error getting user replies:', error);
            return [];
        }
    }

    async getUserMedia(userId, limit = 100) {
        try {
            const { data: posts, error } = await supabaseClient
                .from('posts')
                .select('id, media, media_type, created_at')
                .eq('user_id', userId)
                .not('media', 'is', null)
                .order('created_at', { ascending: false })
                .limit(limit);
            
            if (error) throw error;
            
            return posts?.map(post => ({
                id: post.id,
                url: post.media,
                type: post.media_type || 'image',
                thumbnail: post.media,
                created_at: post.created_at
            })) || [];
        } catch (error) {
            console.error('Error getting user media:', error);
            return [];
        }
    }

    async getUserLikedPosts(userId, limit = 50) {
        try {
            // Get user's reactions with post data
            const { data: reactions, error } = await supabaseClient
                .from('user_reactions')
                .select(`
                    reaction_type,
                    post:post_id (
                        *,
                        users:user_id (id, name, username, avatar_url)
                    )
                `)
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(limit);
            
            if (error) throw error;
            
            return reactions?.map(r => ({
                reaction_type: r.reaction_type,
                post: {
                    id: r.post?.id,
                    content: r.post?.content,
                    media: r.post?.media,
                    userId: r.post?.users?.id,
                    displayName: r.post?.users?.name || r.post?.users?.username,
                    handle: r.post?.users?.username,
                    avatar: r.post?.users?.avatar_url,
                    timestamp: new Date(r.post?.created_at).toLocaleDateString(),
                    reactions: r.post?.reactions || {},
                    engagement: r.post?.engagement || 0
                }
            })) || [];
        } catch (error) {
            console.error('Error getting user liked posts:', error);
            return [];
        }
    }

    async getPostById(postId) {
        try {
            const { data: post, error } = await supabaseClient
                .from('posts')
                .select(`
                    *,
                    users:user_id (id, name, username, avatar_url)
                `)
                .eq('id', postId)
                .single();
            
            if (error) throw error;
            if (!post) return null;
            
            return {
                id: post.id,
                content: post.content,
                media: post.media,
                userId: post.user_id,
                displayName: post.users?.name || post.users?.username,
                handle: post.users?.username,
                avatar: post.users?.avatar_url,
                timestamp: new Date(post.created_at).toLocaleDateString(),
                reactions: post.reactions || {},
                engagement: post.engagement || 0
            };
        } catch (error) {
            console.error('Error getting post by ID:', error);
            return null;
        }
    }

    async getCommentsBetweenUsers(userId1, userId2, days = 30) {
        try {
            const since = new Date();
            since.setDate(since.getDate() - days);
            
            // Get posts where user1 commented on user2's posts
            const { data: comments1, error: error1 } = await supabaseClient
                .from('comments')
                .select('id')
                .eq('user_id', userId1)
                .gte('created_at', since.toISOString());
            
            // Get posts where user2 commented on user1's posts
            const { data: comments2, error: error2 } = await supabaseClient
                .from('comments')
                .select('id')
                .eq('user_id', userId2)
                .gte('created_at', since.toISOString());
            
            if (error1 || error2) throw error1 || error2;
            
            return (comments1?.length || 0) + (comments2?.length || 0);
        } catch (error) {
            console.error('Error getting comments between users:', error);
            return 0;
        }
    }

    async getReactionsBetweenUsers(userId1, userId2, days = 30) {
        try {
            const since = new Date();
            since.setDate(since.getDate() - days);
            
            // This would require a more complex query with post ownership
            // Simplified version: count reactions by user1 on user2's posts
            const { count, error } = await supabaseClient
                .from('user_reactions')
                .select('*', { count: 'exact' })
                .eq('user_id', userId1)
                .gte('created_at', since.toISOString());
            
            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error('Error getting reactions between users:', error);
            return 0;
        }
    }

    async getUserById(userId) {
        try {
            const { data: user, error } = await supabaseClient
                .from('users')
                .select('*')
                .eq('id', userId)
                .single();
            
            if (error) throw error;
            return user;
        } catch (error) {
            console.error('Error getting user by ID:', error);
            return null;
        }
    }

    // Timeline Feed Methods
    async getTrendingPosts(hours = 24, limit = 50) {
        try {
            const since = new Date();
            since.setHours(since.getHours() - hours);
            
            const { data: posts, error } = await supabaseClient
                .from('posts')
                .select(`
                    *,
                    users:user_id (id, name, username, avatar_url)
                `)
                .gte('created_at', since.toISOString())
                .order('engagement', { ascending: false })
                .limit(limit);
            
            if (error) throw error;

            const formatted = posts?.map(post => ({
                id: post.id,
                content: post.content,
                media: post.media,
                userId: post.user_id,
                displayName: post.users?.name || post.users?.username,
                handle: post.users?.username,
                avatar: post.users?.avatar_url,
                timestamp: new Date(post.created_at).toLocaleDateString(),
                reactions: post.reactions || {},
                engagement: post.engagement || 0
            })) || [];

            if (formatted.length > 0) publicCache.set('trending', formatted);
            return formatted;
        } catch (error) {
            console.error('Error getting trending posts:', error);
            return this.getCachedFeed('trending');
        }
    }

    async getPostsByVibe(vibeType, limit = 50) {
        try {
            // Get posts where the dominant reaction matches the vibe type
            const { data: posts, error } = await supabaseClient
                .from('posts')
                .select(`
                    *,
                    users:user_id (id, name, username, avatar_url)
                `)
                .not('reactions', 'is', null)
                .order('created_at', { ascending: false })
                .limit(limit * 2); // Get more to filter
            
            if (error) throw error;
            
            // Filter posts where the specified vibe is dominant
            const filteredPosts = posts?.filter(post => {
                const reactions = post.reactions || {};
                let maxCount = 0;
                let dominantType = '';
                
                Object.entries(reactions).forEach(([type, count]) => {
                    const c = parseInt(count) || 0;
                    if (c > maxCount) {
                        maxCount = c;
                        dominantType = type;
                    }
                });
                
                return dominantType === vibeType;
            }).slice(0, limit);
            
            return filteredPosts?.map(post => ({
                id: post.id,
                content: post.content,
                media: post.media,
                userId: post.user_id,
                displayName: post.users?.name || post.users?.username,
                handle: post.users?.username,
                avatar: post.users?.avatar_url,
                timestamp: new Date(post.created_at).toLocaleDateString(),
                reactions: post.reactions || {},
                engagement: post.engagement || 0
            })) || [];
        } catch (error) {
            console.error('Error getting posts by vibe:', error);
            return [];
        }
    }

    async getFriendsPosts(userId, limit = 50) {
        try {
            // First get user's friends
            const { data: friendships, error: friendError } = await supabaseClient
                .from('friends')
                .select('friend_id, user_id')
                .eq('status', 'accepted')
                .or(`user_id.eq.${userId},friend_id.eq.${userId}`);
            
            if (friendError) throw friendError;
            
            // Extract friend IDs
            const friendIds = friendships?.map(f => 
                f.user_id === userId ? f.friend_id : f.user_id
            ) || [];
            
            if (friendIds.length === 0) return [];
            
            // Get posts from friends
            const { data: posts, error } = await supabaseClient
                .from('posts')
                .select(`
                    *,
                    users:user_id (id, name, username, avatar_url)
                `)
                .in('user_id', friendIds)
                .order('created_at', { ascending: false })
                .limit(limit);
            
            if (error) throw error;
            
            return posts?.map(post => ({
                id: post.id,
                content: post.content,
                media: post.media,
                userId: post.user_id,
                displayName: post.users?.name || post.users?.username,
                handle: post.users?.username,
                avatar: post.users?.avatar_url,
                timestamp: new Date(post.created_at).toLocaleDateString(),
                reactions: post.reactions || {},
                engagement: post.engagement || 0
            })) || [];
        } catch (error) {
            console.error('Error getting friends posts:', error);
            return [];
        }
    }
}

// --- VIDEO SERVICE (VibeStream) ---
export class VideoService {
    async getVibeStream() {
        try {
            const { data: streams, error } = await supabaseClient
                .from('videos')
                .select(`*, channels!inner (id, name, owner_id)`)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return streams || [];
        } catch (error) {
            console.error('Error getting vibe streams:', error);
            return [];
        }
    }

    async createStream(userId, title, description = '') {
        try {
            const { data, error } = await supabaseClient
                .from('videos')
                .insert({
                    user_id: userId,
                    title,
                    description,
                    is_live: true
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating stream:', error);
            throw error;
        }
    }
}

// --- CHAT SERVICE (Sync Rooms & DMs) ---
export class ChatService {
    async getSyncRooms() {
        try {
            const { data: rooms, error } = await supabaseClient
                .from('sync_spaces')
                .select(`*, owner:users (id, username, name)`)
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return rooms || [];
        } catch (error) {
            console.error('Error getting sync rooms:', error);
            return [];
        }
    }

    async createSyncRoom({ name, description, privacy, ownerId }) {
        try {
            const { data, error } = await supabaseClient
                .from('sync_spaces')
                .insert({
                    name,
                    description: description || '',
                    privacy: privacy || 'public',
                    owner_id: ownerId,
                    max_participants: 125,
                    expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating sync room:', error);
            throw error;
        }
    }

    async sendSyncRoomMessage(roomId, senderId, content) {
        try {
            const { data: user } = await supabaseClient.from('users').select('username, avatar_url').eq('id', senderId).single();
            
            const { data, error } = await supabaseClient
                .from('sync_messages')
                .insert({
                    room_id: roomId,
                    sender_id: senderId,
                    username: user?.username || 'Anonymous',
                    user_avatar: user?.avatar_url || '',
                    content
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error sending sync room message:', error);
            throw error;
        }
    }

    async getSyncRoomMessages(roomId) {
        try {
            const { data, error } = await supabaseClient
                .from('sync_messages')
                .select('*')
                .eq('room_id', roomId)
                .order('created_at', { ascending: true })
                .limit(100);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting sync room messages:', error);
            return [];
        }
    }

    subscribeToSyncRoom(roomId, callback) {
        return supabaseClient
            .channel(`sync_room:${roomId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'sync_messages',
                filter: `room_id=eq.${roomId}`
            }, (payload) => {
                callback(payload.new);
            })
            .subscribe();
    }

    async getMessages(userId, partnerId = null) {
        try {
            let query = supabaseClient
                .from('messages')
                .select(`*, users (id, username, name, avatar_url)`)
                .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
                .order('created_at', { ascending: false })
                .limit(50);

            if (partnerId) {
                const convoId = [userId, partnerId].sort().join(':');
                query = supabaseClient
                    .from('messages')
                    .select(`*, users (id, username, name, avatar_url)`)
                    .eq('conversation_id', convoId)
                    .order('created_at', { ascending: true });
            }

            const { data: messages, error } = await query;
            if (error) throw error;
            return messages || [];
        } catch (error) {
            console.error('Error getting messages:', error);
            return [];
        }
    }

    async sendMessage(senderId, receiverId, content) {
        try {
            const { data: message, error } = await supabaseClient
                .from('messages')
                .insert({
                    sender_id: senderId,
                    receiver_id: receiverId,
                    text: content,
                    conversation_id: [senderId, receiverId].sort().join(':')
                })
                .select()
                .single();

            if (error) throw error;
            return message;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    }
}

// --- ADMIN SERVICE ---
export class AdminService {
    async getStats() {
        try {
            const [usersResult, postsResult, reportsResult] = await Promise.allSettled([
                supabaseClient.from('users').select('id', { count: 'exact', head: true }),
                supabaseClient.from('posts').select('id', { count: 'exact', head: true }),
                // FIXED: Use allSettled so a missing 'reports' table doesn't crash the panel
                supabaseClient.from('reports').select('id', { count: 'exact', head: true })
            ]);

            return {
                users: usersResult.status === 'fulfilled' ? (usersResult.value.count || 0) : 0,
                activeNow: usersResult.status === 'fulfilled' ? Math.floor((usersResult.value.count || 0) * 0.1) : 0,
                postsToday: postsResult.status === 'fulfilled' ? (postsResult.value.count || 0) : 0,
                reports: reportsResult.status === 'fulfilled' ? (reportsResult.value.count || 0) : 0
            };
        } catch (error) {
            console.error('Error getting admin stats:', error);
            return { users: 0, activeNow: 0, postsToday: 0, reports: 0 };
        }
    }

    async getAllUsers(limit = 50, offset = 0) {
        try {
            const { data, error } = await supabaseClient
                .from('users')
                .select('id, username, name, email, role, avatar_url, created_at')
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);
            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting all users:', error);
            return [];
        }
    }

    async mergeAdminData(legacyEmail, targetUsername = 'KingKool23') {
        try {
            const { data: targetUser } = await supabaseClient
                .from('users').select('id').eq('username', targetUsername).single();
            if (!targetUser) throw new Error('Target user not found');

            const { data: legacyUser } = await supabaseClient
                .from('users').select('id').eq('email', legacyEmail).single();
            if (!legacyUser) throw new Error('Legacy user not found');

            await supabaseClient.from('posts').update({ user_id: targetUser.id }).eq('user_id', legacyUser.id);
            await supabaseClient.from('comments').update({ user_id: targetUser.id }).eq('user_id', legacyUser.id);
            await supabaseClient.from('users').delete().eq('id', legacyUser.id);

            return { success: true };
        } catch (error) {
            console.error('Merge error:', error);
            return { success: false, error: error.message };
        }
    }

    async banUser(userId) {
        return await supabaseClient.from('users').update({ role: 'banned' }).eq('id', userId);
    }

    async getPostById(postId) {
        try {
            const { data, error } = await supabaseClient
                .from('posts')
                .select('*')
                .eq('id', postId)
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error getting post:', error);
            return null;
        }
    }

    async updatePost(postId, updates) {
        try {
            const { data, error } = await supabaseClient
                .from('posts')
                .update(updates)
                .eq('id', postId)
                .select()
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating post:', error);
            throw error;
        }
    }

    async deletePost(postId) {
        try {
            const { data, error } = await supabaseClient
                .from('posts')
                .delete()
                .eq('id', postId);
            
            if (error) {
                console.error('Admin delete post error:', error);
                throw error;
            }
            
            return { success: true, data };
        } catch (error) {
            console.error('Admin delete post exception:', error);
            throw error;
        }
    }
}

// --- FRIENDS SERVICE ---
export class FriendsService {
    constructor() {}

    async sendFriendRequest(userId, friendId) {
        if (userId === friendId) {
            throw new Error("You can't befriend yourself");
        }
        
        try {
            const { data: existing } = await supabaseClient
                .from('friends')
                .select('*')
                .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`)
                .single();

            if (existing) {
                if (existing.status === 'accepted') {
                    throw new Error('Already friends');
                } else if (existing.status === 'pending') {
                    if (existing.friend_id === userId) {
                        throw new Error('Friend request already received');
                    }
                    throw new Error('Friend request already sent');
                }
            }

            const { data, error } = await supabaseClient
                .from('friends')
                .insert({ user_id: userId, friend_id: friendId, status: 'pending' })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error sending friend request:', error);
            throw error;
        }
    }

    async acceptFriendRequest(userId, friendId) {
        try {
            const { error } = await supabaseClient
                .from('friends')
                .update({ status: 'accepted' })
                .eq('friend_id', userId)
                .eq('user_id', friendId)
                .eq('status', 'pending');

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error accepting friend request:', error);
            throw error;
        }
    }

    async rejectFriendRequest(userId, friendId) {
        try {
            const { error } = await supabaseClient
                .from('friends')
                .update({ status: 'rejected' })
                .eq('friend_id', userId)
                .eq('user_id', friendId)
                .eq('status', 'pending');

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error rejecting friend request:', error);
            throw error;
        }
    }

    async unfriend(userId, friendId) {
        try {
            const { error } = await supabaseClient
                .from('friends')
                .delete()
                .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error removing friend:', error);
            throw error;
        }
    }

    async getFriends(userId) {
        try {
            const { data, error } = await supabaseClient
                .from('friends')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url),
                    friend:friend_id(id, username, name, avatar_url)
                `)
                .eq('status', 'accepted')
                .or(`user_id.eq.${userId},friend_id.eq.${userId}`);

            if (error) throw error;
            
            return (data || []).map(f => {
                const friendUser = f.user_id === userId ? f.friend : f.user;
                return {
                    id: f.id,
                    friendId: friendUser.id,
                    username: friendUser.username,
                    name: friendUser.name,
                    avatarUrl: friendUser.avatar_url,
                    friendSince: f.created_at
                };
            });
        } catch (error) {
            console.error('Error getting friends:', error);
            return [];
        }
    }

    async getPendingRequests(userId) {
        try {
            const { data, error } = await supabaseClient
                .from('friends')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `)
                .eq('status', 'pending')
                .eq('friend_id', userId);

            if (error) throw error;

            return (data || []).map(f => ({
                id: f.id,
                requestId: f.user_id,
                username: f.user.username,
                name: f.user.name,
                avatarUrl: f.user.avatar_url,
                requestedAt: f.created_at
            }));
        } catch (error) {
            console.error('Error getting pending requests:', error);
            return [];
        }
    }

    async getSentRequests(userId) {
        try {
            const { data, error } = await supabaseClient
                .from('friends')
                .select(`
                    *,
                    friend:friend_id(id, username, name, avatar_url)
                `)
                .eq('status', 'pending')
                .eq('user_id', userId);

            if (error) throw error;

            return (data || []).map(f => ({
                id: f.id,
                requestId: f.friend_id,
                username: f.friend.username,
                name: f.friend.name,
                avatarUrl: f.friend.avatar_url,
                sentAt: f.created_at
            }));
        } catch (error) {
            console.error('Error getting sent requests:', error);
            return [];
        }
    }

    async updateTopEight(userId, topEightIds) {
        try {
            const { data, error } = await supabaseClient
                .from('users')
                .update({ top_eight: topEightIds })
                .eq('id', userId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating top eight:', error);
            throw error;
        }
    }

    async getFriendsCount(userId) {
        try {
            const { count, error } = await supabaseClient
                .from('friends')
                .select('*', { count: 'exact' })
                .eq('status', 'accepted')
                .or(`user_id.eq.${userId},friend_id.eq.${userId}`);
            
            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error('Error getting friends count:', error);
            return 0;
        }
    }

    // ============================================
    // ENHANCED FRIENDS FEATURES
    // ============================================

    async getMutualFriends(userId, otherUserId) {
        try {
            // Use the database function
            const { data, error } = await supabaseClient
                .rpc('get_mutual_friends', {
                    user1_id: userId,
                    user2_id: otherUserId
                });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting mutual friends:', error);
            return [];
        }
    }

    async getMutualFriendsCount(userId, otherUserId) {
        try {
            const mutuals = await this.getMutualFriends(userId, otherUserId);
            return mutuals.length;
        } catch (error) {
            console.error('Error getting mutual friends count:', error);
            return 0;
        }
    }

    async updateInteraction(userId, friendId) {
        try {
            // Update last interaction time and increment count
            const { error } = await supabaseClient
                .from('friends')
                .update({
                    last_interaction: new Date().toISOString(),
                    interaction_count: supabaseClient.rpc('increment', { row_id: friendId })
                })
                .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`)
                .eq('status', 'accepted');

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error updating interaction:', error);
            return false;
        }
    }

    async getFriendSuggestions(userId, limit = 10) {
        try {
            // Get user's friends
            const { data: myFriends, error: friendsError } = await supabaseClient
                .from('friends')
                .select('friend_id, user_id')
                .eq('status', 'accepted')
                .or(`user_id.eq.${userId},friend_id.eq.${userId}`);

            if (friendsError) throw friendsError;

            const myFriendIds = myFriends?.map(f => 
                f.user_id === userId ? f.friend_id : f.user_id
            ) || [];

            // Get friends of friends
            const { data: friendsOfFriends, error: fofError } = await supabaseClient
                .from('friends')
                .select(`
                    user_id,
                    friend_id,
                    user:user_id(id, username, name, avatar_url, vibe_type),
                    friend:friend_id(id, username, name, avatar_url, vibe_type)
                `)
                .eq('status', 'accepted')
                .in('user_id', myFriendIds)
                .not('friend_id', 'in', `(${[userId, ...myFriendIds].join(',')})`)
                .limit(limit * 2);

            if (fofError) throw fofError;

            // Count mutual connections
            const suggestions = [];
            const seen = new Set();

            for (const row of friendsOfFriends || []) {
                const suggestedId = row.friend_id;
                if (seen.has(suggestedId)) continue;
                seen.add(suggestedId);

                // Count how many mutual friends
                const mutualCount = friendsOfFriends.filter(
                    r => r.friend_id === suggestedId
                ).length;

                suggestions.push({
                    id: suggestedId,
                    username: row.friend.username,
                    name: row.friend.name,
                    avatar_url: row.friend.avatar_url,
                    vibe_type: row.friend.vibe_type,
                    mutual_count: mutualCount,
                    mutual_friend_ids: friendsOfFriends
                        .filter(r => r.friend_id === suggestedId)
                        .map(r => r.user_id)
                });
            }

            // Sort by mutual count and return top
            return suggestions
                .sort((a, b) => b.mutual_count - a.mutual_count)
                .slice(0, limit);
        } catch (error) {
            console.error('Error getting friend suggestions:', error);
            return [];
        }
    }

    async toggleFavorite(userId, friendId) {
        try {
            // Get current state
            const { data: existing } = await supabaseClient
                .from('friends')
                .select('is_favorite')
                .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`)
                .eq('status', 'accepted')
                .single();

            const newState = !existing?.is_favorite;

            const { error } = await supabaseClient
                .from('friends')
                .update({ is_favorite: newState })
                .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`)
                .eq('status', 'accepted');

            if (error) throw error;
            return { isFavorite: newState };
        } catch (error) {
            console.error('Error toggling favorite:', error);
            throw error;
        }
    }

    async getFavoriteFriends(userId) {
        try {
            const { data, error } = await supabaseClient
                .from('friends')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url, vibe_type),
                    friend:friend_id(id, username, name, avatar_url, vibe_type)
                `)
                .eq('status', 'accepted')
                .eq('is_favorite', true)
                .or(`user_id.eq.${userId},friend_id.eq.${userId}`);

            if (error) throw error;

            return (data || []).map(f => {
                const isUser = f.user_id === userId;
                const friend = isUser ? f.friend : f.user;
                return {
                    id: friend.id,
                    username: friend.username,
                    name: friend.name,
                    avatarUrl: friend.avatar_url,
                    vibeType: friend.vibe_type,
                    since: f.created_at,
                    lastInteraction: f.last_interaction,
                    isFavorite: true
                };
            });
        } catch (error) {
            console.error('Error getting favorite friends:', error);
            return [];
        }
    }

    async getRecentlyActiveFriends(userId, hours = 24) {
        try {
            const since = new Date();
            since.setHours(since.getHours() - hours);

            const { data, error } = await supabaseClient
                .from('friends')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url),
                    friend:friend_id(id, username, name, avatar_url)
                `)
                .eq('status', 'accepted')
                .gte('last_interaction', since.toISOString())
                .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
                .order('last_interaction', { ascending: false });

            if (error) throw error;

            return (data || []).map(f => {
                const isUser = f.user_id === userId;
                const friend = isUser ? f.friend : f.user;
                return {
                    id: friend.id,
                    username: friend.username,
                    name: friend.name,
                    avatarUrl: friend.avatar_url,
                    lastInteraction: f.last_interaction
                };
            });
        } catch (error) {
            console.error('Error getting recently active friends:', error);
            return [];
        }
    }
}

// --- PRIVACY SETTINGS SERVICE ---
export class PrivacyService {
    constructor() {}

    async getSettings(userId) {
        try {
            const { data, error } = await supabaseClient
                .from('user_privacy_settings')
                .select('*')
                .eq('user_id', userId)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error getting privacy settings:', error);
            return null;
        }
    }

    async updateSettings(userId, settings) {
        try {
            const { data, error } = await supabaseClient
                .from('user_privacy_settings')
                .upsert({
                    user_id: userId,
                    ...settings,
                    updated_at: new Date().toISOString()
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating privacy settings:', error);
            throw error;
        }
    }

    async canUserMessage(senderId, recipientId) {
        try {
            // Use the database function
            const { data, error } = await supabaseClient
                .rpc('can_user_message', {
                    sender_id: senderId,
                    recipient_id: recipientId
                });

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error checking messaging permission:', error);
            return false;
        }
    }

    async canSendFriendRequest(senderId, recipientId) {
        try {
            const { data: settings } = await supabaseClient
                .from('user_privacy_settings')
                .select('who_can_friend_request')
                .eq('user_id', recipientId)
                .single();

            const privacy = settings?.who_can_friend_request || 'everyone';

            switch (privacy) {
                case 'everyone':
                    return true;
                case 'friends_of_friends':
                    // Check if they have mutual friends
                    const { data: mutuals } = await supabaseClient
                        .rpc('get_mutual_friends', {
                            user1_id: senderId,
                            user2_id: recipientId
                        });
                    return (mutuals?.length || 0) > 0;
                case 'nobody':
                    return false;
                default:
                    return true;
            }
        } catch (error) {
            console.error('Error checking friend request permission:', error);
            return true; // Default to allowing
        }
    }
}

// --- MESSAGING SERVICE ---
export class MessagingService {
    constructor() {}

    async getOrCreateConversation(participants) {
        try {
            // Sort participants to ensure consistent conversation ID lookup
            const sortedParticipants = [...participants].sort();

            // Fetch all conversations, then manually filter participants client-side
            const { data: allConversations, error: convError } = await supabaseClient
                .from('conversations')
                .select(`
                    id,
                    participants:conversation_participants(user_id)
                `);

            if (convError) throw convError;

            // Manually filter to ensure all participants match exactly
            const matchedConversation = (allConversations || []).find(conv => {
                const convParticipants = conv.participants.map(p => p.user_id).sort();
                return JSON.stringify(convParticipants) === JSON.stringify(sortedParticipants);
            });

            if (matchedConversation) {
                return matchedConversation.id;
            }

            // If no existing conversation, create a new one
            const { data: newConversation, error: createConvError } = await supabaseClient
                .from('conversations')
                .insert({})
                .select('id')
                .single();

            if (createConvError) throw createConvError;

            // Add participants to the new conversation
            const participantInserts = sortedParticipants.map(userId => ({
                conversation_id: newConversation.id,
                user_id: userId
            }));

            const { error: participantError } = await supabaseClient
                .from('conversation_participants')
                .insert(participantInserts);

            if (participantError) throw participantError;

            return newConversation.id;

        } catch (error) {
            console.error('Error getting or creating conversation:', error);
            throw error;
        }
    }

    async sendMessage(conversationId, senderId, content) {
        try {
            const { data, error } = await supabaseClient
                .from('messages')
                .insert({
                    conversation_id: conversationId,
                    sender_id: senderId,
                    content: content
                })
                .select('*')
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    }

    async getConversations(userId) {
        try {
            const { data, error } = await supabaseClient
                .from('conversation_participants')
                .select(`
                    conversation_id,
                    last_read_at,
                    conversation:conversations(
                        id,
                        updated_at,
                        participants:conversation_participants(
                            user_id,
                            user:user_id(id, username, name, avatar_url)
                        ),
                        messages(
                            id,
                            sender_id,
                            content,
                            created_at,
                            is_read
                        )
                    )
                `)
                .eq('user_id', userId)
                .order('conversation.updated_at', { ascending: false });

            if (error) throw error;

            return (data || []).map(cp => {
                const otherParticipants = cp.conversation.participants.filter(p => p.user_id !== userId);
                const lastMessage = cp.conversation.messages?.[0];
                
                return {
                    id: cp.conversation_id,
                    updatedAt: cp.conversation.updated_at,
                    lastMessage: lastMessage ? {
                        id: lastMessage.id,
                        content: lastMessage.content,
                        senderId: lastMessage.sender_id,
                        createdAt: lastMessage.created_at,
                        isRead: lastMessage.is_read
                    } : null,
                    unreadCount: cp.conversation.messages?.filter(m => !m.is_read && m.sender_id !== userId).length || 0,
                    participants: otherParticipants.map(p => ({
                        id: p.user.id,
                        username: p.user.username,
                        name: p.user.name,
                        avatarUrl: p.user.avatar_url
                    }))
                };
            });
        } catch (error) {
            console.error('Error getting conversations:', error);
            return [];
        }
    }

    async getConversation(conversationId, userId) {
        try {
            const { data: messages, error } = await supabaseClient
                .from('messages')
                .select(`
                    *,
                    sender:sender_id(id, username, name, avatar_url)
                `)
                .eq('conversation_id', conversationId)
                .order('created_at', { ascending: true });

            if (error) throw error;

            const { data: participants } = await supabaseClient
                .from('conversation_participants')
                .select(`
                    user:user_id(id, username, name, avatar_url)
                `)
                .eq('conversation_id', conversationId);

            return {
                id: conversationId,
                messages: (messages || []).map(m => ({
                    id: m.id,
                    senderId: m.sender_id,
                    senderName: m.sender.name,
                    senderUsername: m.sender.username,
                    senderAvatar: m.sender.avatar_url,
                    content: m.content,
                    mediaUrl: m.media_url,
                    createdAt: m.created_at,
                    isRead: m.is_read,
                    isMine: m.sender_id === userId
                })),
                participants: (participants || []).map(p => p.user)
            };
        } catch (error) {
            console.error('Error getting conversation:', error);
            return null;
        }
    }

    async startConversation(userId, otherUserId) {
        try {
            // Check if conversation already exists
            const { data: existing } = await supabaseClient
                .from('conversation_participants')
                .select('conversation_id')
                .eq('user_id', userId);

            if (existing?.length) {
                for (const ep of existing) {
                    const { data: other } = await supabaseClient
                        .from('conversation_participants')
                        .select('user_id')
                        .eq('conversation_id', ep.conversation_id)
                        .eq('user_id', otherUserId)
                        .single();
                    if (other) {
                        return ep.conversation_id;
                    }
                }
            }

            // Create new conversation
            const { data: conversation, error } = await supabaseClient
                .from('conversations')
                .insert({})
                .select()
                .single();

            if (error) throw error;

            // Add participants
            await supabaseClient
                .from('conversation_participants')
                .insert([
                    { conversation_id: conversation.id, user_id: userId },
                    { conversation_id: conversation.id, user_id: otherUserId }
                ]);

            return conversation.id;
        } catch (error) {
            console.error('Error starting conversation:', error);
            throw error;
        }
    }

    async sendMessage(conversationId, senderId, content, mediaFile = null) {
        try {
            let mediaUrl = null;

            if (mediaFile) {
                const fileExt = mediaFile.name.split('.').pop();
                const filePath = `messages/${conversationId}/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
                
                const { error: uploadError } = await supabaseClient.storage
                    .from('message-media')
                    .upload(filePath, mediaFile);

                if (!uploadError) {
                    const { data: urlData } = supabaseClient.storage
                        .from('message-media')
                        .getPublicUrl(filePath);
                    mediaUrl = urlData.publicUrl;
                }
            }

            const { data, error } = await supabaseClient
                .from('messages')
                .insert({
                    conversation_id: conversationId,
                    sender_id: senderId,
                    content,
                    media_url: mediaUrl
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    }

    async markAsRead(conversationId, userId) {
        try {
            await supabaseClient
                .from('conversation_participants')
                .update({ last_read_at: new Date().toISOString() })
                .eq('conversation_id', conversationId)
                .eq('user_id', userId);

            await supabaseClient
                .from('messages')
                .update({ is_read: true })
                .eq('conversation_id', conversationId)
                .neq('sender_id', userId);
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    }

    async getMessageCount(userId1, userId2, days = 30) {
        try {
            const since = new Date();
            since.setDate(since.getDate() - days);

            // First find the conversation between these users
            const { data: conversations, error: convError } = await supabaseClient
                .from('conversation_participants')
                .select('conversation_id')
                .eq('user_id', userId1);

            if (convError) throw convError;

            if (!conversations || conversations.length === 0) return 0;

            const conversationIds = conversations.map(c => c.conversation_id);

            // Check which conversations include userId2
            const { data: sharedConversations, error: sharedError } = await supabaseClient
                .from('conversation_participants')
                .select('conversation_id')
                .in('conversation_id', conversationIds)
                .eq('user_id', userId2);

            if (sharedError) throw sharedError;

            if (!sharedConversations || sharedConversations.length === 0) return 0;

            const sharedConversationIds = sharedConversations.map(c => c.conversation_id);

            // Count messages in these conversations from the last N days
            const { count, error } = await supabaseClient
                .from('messages')
                .select('*', { count: 'exact' })
                .in('conversation_id', sharedConversationIds)
                .gte('created_at', since.toISOString());

            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error('Error getting message count:', error);
            return 0;
        }
    }

    // ============================================
    // ENHANCED MESSAGING FEATURES
    // ============================================

    async sendVoiceMessage(conversationId, audioBlob, duration) {
        try {
            // Upload voice file
            const fileName = `voice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.webm`;
            const filePath = `voice-messages/${conversationId}/${fileName}`;
            
            const { error: uploadError } = await supabaseClient.storage
                .from('message-media')
                .upload(filePath, audioBlob);

            if (uploadError) throw uploadError;

            // Get public URL
            const { data: urlData } = supabaseClient.storage
                .from('message-media')
                .getPublicUrl(filePath);

            // Create message
            const { data: message, error: msgError } = await supabaseClient
                .from('messages')
                .insert({
                    conversation_id: conversationId,
                    sender_id: (await supabaseClient.auth.getUser()).data.user?.id,
                    content: '🎙️ Voice message',
                    media_url: urlData.publicUrl,
                    media_type: 'voice'
                })
                .select()
                .single();

            if (msgError) throw msgError;

            // Create voice message record
            const { error: voiceError } = await supabaseClient
                .from('voice_messages')
                .insert({
                    message_id: message.id,
                    duration: duration,
                    file_path: filePath
                });

            if (voiceError) throw voiceError;

            return message;
        } catch (error) {
            console.error('Error sending voice message:', error);
            throw error;
        }
    }

    async getVoiceMessage(messageId) {
        try {
            const { data, error } = await supabaseClient
                .from('voice_messages')
                .select('*')
                .eq('message_id', messageId)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error getting voice message:', error);
            return null;
        }
    }

    async addMessageReaction(messageId, reactionType) {
        try {
            const userId = (await supabaseClient.auth.getUser()).data.user?.id;
            
            const { data, error } = await supabaseClient
                .from('message_reactions')
                .insert({
                    message_id: messageId,
                    user_id: userId,
                    reaction_type: reactionType
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error adding reaction:', error);
            throw error;
        }
    }

    async removeMessageReaction(messageId, reactionType) {
        try {
            const userId = (await supabaseClient.auth.getUser()).data.user?.id;
            
            const { error } = await supabaseClient
                .from('message_reactions')
                .delete()
                .eq('message_id', messageId)
                .eq('user_id', userId)
                .eq('reaction_type', reactionType);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error removing reaction:', error);
            throw error;
        }
    }

    async getMessageReactions(messageId) {
        try {
            const { data, error } = await supabaseClient
                .from('message_reactions')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `)
                .eq('message_id', messageId);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting reactions:', error);
            return [];
        }
    }

    async editMessage(messageId, newContent) {
        try {
            const { data, error } = await supabaseClient
                .from('messages')
                .update({
                    content: newContent,
                    is_edited: true,
                    edited_at: new Date().toISOString()
                })
                .eq('id', messageId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error editing message:', error);
            throw error;
        }
    }

    async deleteMessage(messageId) {
        try {
            const { error } = await supabaseClient
                .from('messages')
                .delete()
                .eq('id', messageId);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting message:', error);
            throw error;
        }
    }

    async replyToMessage(messageId, replyContent, conversationId) {
        try {
            const senderId = (await supabaseClient.auth.getUser()).data.user?.id;
            
            const { data, error } = await supabaseClient
                .from('messages')
                .insert({
                    conversation_id: conversationId,
                    sender_id: senderId,
                    content: replyContent,
                    reply_to: messageId
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error sending reply:', error);
            throw error;
        }
    }

    async searchMessages(conversationId, query) {
        try {
            const { data, error } = await supabaseClient
                .from('messages')
                .select(`
                    *,
                    sender:sender_id(id, username, name, avatar_url)
                `)
                .eq('conversation_id', conversationId)
                .ilike('content', `%${query}%`)
                .order('created_at', { ascending: false })
                .limit(50);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error searching messages:', error);
            return [];
        }
    }

    // ============================================
    // GROUP MESSAGING
    // ============================================

    async createGroupConversation(title, participantIds, description = '') {
        try {
            const creatorId = (await supabaseClient.auth.getUser()).data.user?.id;
            
            // Ensure creator is in participants
            if (!participantIds.includes(creatorId)) {
                participantIds.push(creatorId);
            }

            // Validate group size (3-5 people for MVP)
            if (participantIds.length < 3 || participantIds.length > 5) {
                throw new Error('Group must have 3-5 members');
            }

            // Create conversation
            const { data: conversation, error: convError } = await supabaseClient
                .from('conversations')
                .insert({
                    type: 'group',
                    title,
                    description,
                    created_by: creatorId
                })
                .select()
                .single();

            if (convError) throw convError;

            // Add participants
            const participants = participantIds.map(userId => ({
                conversation_id: conversation.id,
                user_id: userId,
                role: userId === creatorId ? 'admin' : 'member'
            }));

            const { error: partError } = await supabaseClient
                .from('conversation_participants')
                .insert(participants);

            if (partError) throw partError;

            return conversation;
        } catch (error) {
            console.error('Error creating group:', error);
            throw error;
        }
    }

    async addGroupMember(conversationId, userId) {
        try {
            // Check if already member
            const { data: existing } = await supabaseClient
                .from('conversation_participants')
                .select('id')
                .eq('conversation_id', conversationId)
                .eq('user_id', userId)
                .single();

            if (existing) return { alreadyMember: true };

            // Check group size
            const { count } = await supabaseClient
                .from('conversation_participants')
                .select('id', { count: 'exact' })
                .eq('conversation_id', conversationId);

            if (count >= 5) {
                throw new Error('Group is full (max 5 members)');
            }

            const { data, error } = await supabaseClient
                .from('conversation_participants')
                .insert({
                    conversation_id: conversationId,
                    user_id: userId,
                    role: 'member'
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error adding member:', error);
            throw error;
        }
    }

    async removeGroupMember(conversationId, userId) {
        try {
            const { error } = await supabaseClient
                .from('conversation_participants')
                .delete()
                .eq('conversation_id', conversationId)
                .eq('user_id', userId);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error removing member:', error);
            throw error;
        }
    }

    async leaveGroup(conversationId) {
        try {
            const userId = (await supabaseClient.auth.getUser()).data.user?.id;
            return await this.removeGroupMember(conversationId, userId);
        } catch (error) {
            console.error('Error leaving group:', error);
            throw error;
        }
    }

    async updateGroupTitle(conversationId, newTitle) {
        try {
            const { data, error } = await supabaseClient
                .from('conversations')
                .update({ title: newTitle })
                .eq('id', conversationId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating group title:', error);
            throw error;
        }
    }

    async getGroupMembers(conversationId) {
        try {
            const { data, error } = await supabaseClient
                .from('conversation_participants')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url, vibe_type)
                `)
                .eq('conversation_id', conversationId);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting group members:', error);
            return [];
        }
    }

    // ============================================
    // TYPING INDICATORS (Real-time)
    // ============================================

    subscribeToTyping(conversationId, callback) {
        const channel = supabaseClient
            .channel(`typing:${conversationId}`)
            .on('broadcast', { event: 'typing' }, (payload) => {
                callback(payload.payload);
            })
            .subscribe();

        return () => {
            supabaseClient.removeChannel(channel);
        };
    }

    async sendTypingStatus(conversationId, isTyping) {
        try {
            const userId = (await supabaseClient.auth.getUser()).data.user?.id;
            
            await supabaseClient
                .channel(`typing:${conversationId}`)
                .send({
                    type: 'broadcast',
                    event: 'typing',
                    payload: {
                        user_id: userId,
                        is_typing: isTyping,
                        timestamp: new Date().toISOString()
                    }
                });
        } catch (error) {
            console.error('Error sending typing status:', error);
        }
    }

    // ============================================
    // PRESENCE / ONLINE STATUS
    // ============================================

    subscribeToPresence(callback) {
        const channel = supabaseClient
            .channel('online-users')
            .on('presence', { event: 'sync' }, () => {
                const state = channel.presenceState();
                const onlineUsers = Object.values(state).flat().map(p => p.user_id);
                callback(new Set(onlineUsers));
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    const userId = (await supabaseClient.auth.getUser()).data.user?.id;
                    await channel.track({ user_id: userId, online_at: new Date().toISOString() });
                }
            });

        return () => {
            supabaseClient.removeChannel(channel);
        };
    }

    // ============================================
    // REAL-TIME MESSAGE SUBSCRIPTION
    // ============================================

    subscribeToMessages(conversationId, callback) {
        const subscription = supabaseClient
            .channel(`messages:${conversationId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `conversation_id=eq.${conversationId}`
            }, (payload) => {
                callback(payload.new);
            })
            .subscribe();

        return () => {
            supabaseClient.removeChannel(subscription);
        };
    }

    subscribeToMessageReactions(conversationId, callback) {
        const subscription = supabaseClient
            .channel(`reactions:${conversationId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'message_reactions'
            }, (payload) => {
                callback(payload);
            })
            .subscribe();

        return () => {
            supabaseClient.removeChannel(subscription);
        };
    }
}

// --- NOTIFICATIONS SERVICE ---
export class NotificationsService {
    constructor() {}

    async getNotifications(userId, limit = 50) {
        try {
            const { data, error } = await supabaseClient
                .from('notifications')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting notifications:', error);
            return [];
        }
    }

    async getUnreadCount(userId) {
        try {
            const { count, error } = await supabaseClient
                .from('notifications')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', userId)
                .eq('is_read', false);

            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error('Error getting unread count:', error);
            return 0;
        }
    }

    async createNotification(userId, type, title, message, referenceId = null, referenceType = null) {
        try {
            const { data, error } = await supabaseClient
                .from('notifications')
                .insert({
                    user_id: userId,
                    type,
                    title,
                    message,
                    reference_id: referenceId,
                    reference_type: referenceType
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating notification:', error);
            throw error;
        }
    }

    async markAsRead(notificationId, userId) {
        try {
            const { error } = await supabaseClient
                .from('notifications')
                .update({ is_read: true })
                .eq('id', notificationId)
                .eq('user_id', userId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error marking notification as read:', error);
            throw error;
        }
    }

    async markAllAsRead(userId) {
        try {
            const { error } = await supabaseClient
                .from('notifications')
                .update({ is_read: true })
                .eq('user_id', userId)
                .eq('is_read', false);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error marking all as read:', error);
            throw error;
        }
    }

    async deleteNotification(notificationId, userId) {
        try {
            const { error } = await supabaseClient
                .from('notifications')
                .delete()
                .eq('id', notificationId)
                .eq('user_id', userId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error deleting notification:', error);
            throw error;
        }
    }

    async notifyFriendRequest(senderId, recipientId, senderName) {
        await this.createNotification(
            recipientId,
            'friend_request',
            'New Friend Request',
            `${senderName} sent you a friend request`,
            senderId,
            'friend'
        );
    }

    async notifyFriendAccepted(userId, friendName) {
        await this.createNotification(
            userId,
            'friend_accepted',
            'Friend Request Accepted',
            `${friendName} accepted your friend request`
        );
    }

    async notifyComment(postId, postOwnerId, commenterName, postContent) {
        await this.createNotification(
            postOwnerId,
            'comment',
            'New Comment',
            `${commenterName} commented on your post: "${postContent.substring(0, 50)}..."`,
            postId,
            'post'
        );
    }

    async notifyMessage(senderId, recipientId, senderName) {
        await this.createNotification(
            recipientId,
            'message',
            'New Message',
            `${senderName} sent you a message`,
            senderId,
            'conversation'
        );
    }
}

// --- VIBE SIGNALS SERVICE ---
export class VibeSignalsService {
    constructor() {}

    async sendVibeSignal(fromUserId, toUserId) {
        if (fromUserId === toUserId) {
            throw new Error("Can't vibe with yourself!");
        }

        try {
            const { error } = await supabaseClient
                .from('vibe_signals')
                .insert({ from_user_id: fromUserId, to_user_id: toUserId });

            if (error?.code === '23505') {
                throw new Error('Already sent a vibe signal!');
            }
            if (error) throw error;

            // Update count on target user
            await supabaseClient.rpc('increment_vibe_signals', { user_id: toUserId });

            return { success: true };
        } catch (error) {
            console.error('Error sending vibe signal:', error);
            throw error;
        }
    }

    async removeVibeSignal(fromUserId, toUserId) {
        try {
            const { error } = await supabaseClient
                .from('vibe_signals')
                .delete()
                .eq('from_user_id', fromUserId)
                .eq('to_user_id', toUserId);

            if (error) throw error;

            // Update count
            await supabaseClient.rpc('decrement_vibe_signals', { user_id: toUserId });

            return { success: true };
        } catch (error) {
            console.error('Error removing vibe signal:', error);
            throw error;
        }
    }

    async getVibeSignalsSent(userId) {
        try {
            const { data, error } = await supabaseClient
                .from('vibe_signals')
                .select('to_user_id, created_at')
                .eq('from_user_id', userId);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting vibe signals:', error);
            return [];
        }
    }

    async hasSentVibeSignal(fromUserId, toUserId) {
        try {
            const { data, error } = await supabaseClient
                .from('vibe_signals')
                .select('id')
                .eq('from_user_id', fromUserId)
                .eq('to_user_id', toUserId)
                .single();

            return !!data;
        } catch (error) {
            return false;
        }
    }
}

// --- DEBATE SERVICE ---
export class DebateService {
    constructor() {}

    async createDebateRoom(postId, title, description, sideALabel = 'Side A', sideBLabel = 'Side B', userId) {
        try {
            const { data, error } = await supabaseClient
                .from('debate_rooms')
                .insert({
                    post_id: postId,
                    title,
                    description,
                    side_a_label: sideALabel,
                    side_b_label: sideBLabel,
                    created_by: userId
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating debate room:', error);
            throw error;
        }
    }

    async getDebateRoom(postId) {
        try {
            const { data, error } = await supabaseClient
                .from('debate_rooms')
                .select('*, users!inner (id, username, name, avatar_url)')
                .eq('post_id', postId)
                .eq('is_active', true)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error getting debate room:', error);
            return null;
        }
    }

    async getDebateRoomById(debateId) {
        try {
            const { data, error } = await supabaseClient
                .from('debate_rooms')
                .select('*, users!inner (id, username, name, avatar_url)')
                .eq('id', debateId)
                .eq('is_active', true)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error getting debate room by ID:', error);
            return null;
        }
    }

    async getActiveDebates(limit = 50) {
        try {
            const { data, error } = await supabaseClient
                .from('debate_rooms')
                .select(`
                    *,
                    users!inner (id, username, name, avatar_url),
                    debate_participants (count),
                    debate_comments (count)
                `)
                .eq('is_active', true)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;

            return data?.map(d => ({
                id: d.id,
                title: d.title,
                description: d.description,
                side_a_label: d.side_a_label,
                side_b_label: d.side_b_label,
                status: d.status || 'active',
                created_by: d.users,
                participant_count: d.debate_participants?.[0]?.count || 0,
                comment_count: d.debate_comments?.[0]?.count || 0,
                created_at: d.created_at
            })) || [];
        } catch (error) {
            console.error('Error getting active debates:', error);
            return [];
        }
    }

    async joinDebateSide(debateId, userId, side) {
        try {
            const { data, error } = await supabaseClient
                .from('debate_participants')
                .upsert({
                    debate_id: debateId,
                    user_id: userId,
                    side: side
                }, {
                    onConflict: 'debate_id,user_id'
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error joining debate side:', error);
            throw error;
        }
    }

    async getDebateParticipants(debateId) {
        try {
            const { data, error } = await supabaseClient
                .from('debate_participants')
                .select('*, users!inner (id, username, name, avatar_url)')
                .eq('debate_id', debateId);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting debate participants:', error);
            return [];
        }
    }

    async getDebateStats(debateId) {
        try {
            const { data, error } = await supabaseClient
                .rpc('get_debate_stats', { debate_uuid: debateId });

            if (error) throw error;
            return data || { side_a_count: 0, side_b_count: 0, total_participants: 0 };
        } catch (error) {
            console.error('Error getting debate stats:', error);
            return { side_a_count: 0, side_b_count: 0, total_participants: 0 };
        }
    }

    async getDebateComments(debateId, side = null) {
        try {
            let query = supabaseClient
                .from('comments')
                .select(`*, users!inner (id, username, name, avatar_url)`)
                .eq('is_debate_comment', true)
                .order('created_at', { ascending: true });

            if (side) {
                query = query.eq('debate_side', side);
            }

            const { data, error } = await query;

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting debate comments:', error);
            return [];
        }
    }

    async addDebateComment(debateId, postId, userId, content, side) {
        try {
            const { data, error } = await supabaseClient
                .from('comments')
                .insert({
                    post_id: postId,
                    user_id: userId,
                    text: content,
                    is_debate_comment: true,
                    debate_side: side
                })
                .select(`*, users!inner (id, username, name, avatar_url)`)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error adding debate comment:', error);
            throw error;
        }
    }

    async voteDebateComment(commentId, userId, vote) {
        try {
            const { data, error } = await supabaseClient
                .from('debate_comment_votes')
                .upsert({
                    comment_id: commentId,
                    user_id: userId,
                    vote: vote
                }, {
                    onConflict: 'comment_id,user_id'
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error voting on debate comment:', error);
            throw error;
        }
    }

    async closeDebateRoom(debateId, userId) {
        try {
            // Verify the user is the debate creator
            const { data: debate, error: fetchError } = await supabaseClient
                .from('debate_rooms')
                .select('created_by')
                .eq('id', debateId)
                .single();

            if (fetchError) throw fetchError;
            if (!debate) throw new Error('Debate not found');
            if (debate.created_by !== userId) throw new Error('Only the debate creator can close this debate');

            const { data, error } = await supabaseClient
                .from('debate_rooms')
                .update({ is_active: false })
                .eq('id', debateId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error closing debate room:', error);
            throw error;
        }
    }

    async getDebateCommentVoteCounts(commentIds) {
        try {
            if (!commentIds || commentIds.length === 0) return {};

            const { data, error } = await supabaseClient
                .from('debate_comment_votes')
                .select('comment_id, vote')
                .in('comment_id', commentIds);

            if (error) throw error;

            // Aggregate into { comment_id: { upvotes, downvotes, score } }
            const voteMap = {};
            (data || []).forEach(v => {
                if (!voteMap[v.comment_id]) {
                    voteMap[v.comment_id] = { upvotes: 0, downvotes: 0, score: 0 };
                }
                if (v.vote === 1) voteMap[v.comment_id].upvotes++;
                else voteMap[v.comment_id].downvotes++;
                voteMap[v.comment_id].score += v.vote;
            });
            return voteMap;
        } catch (error) {
            console.error('Error getting debate comment vote counts:', error);
            return {};
        }
    }
}

// --- PROFILE ENHANCED SERVICE ---
export class ProfileService {
    constructor() {}

    // ============================================
    // VIBE LIKES (I Like Your Vibe)
    // ============================================

    async addVibeLike(userId, likedUserId) {
        try {
            const { data, error } = await supabaseClient
                .from('user_vibe_likes')
                .insert({ user_id: userId, liked_user_id: likedUserId })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error adding vibe like:', error);
            throw error;
        }
    }

    async removeVibeLike(userId, likedUserId) {
        try {
            const { error } = await supabaseClient
                .from('user_vibe_likes')
                .delete()
                .eq('user_id', userId)
                .eq('liked_user_id', likedUserId);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error removing vibe like:', error);
            throw error;
        }
    }

    async hasVibeLiked(userId, likedUserId) {
        try {
            const { data, error } = await supabaseClient
                .from('user_vibe_likes')
                .select('id')
                .eq('user_id', userId)
                .eq('liked_user_id', likedUserId)
                .single();

            if (error && error.code !== 'PGRST116') throw error;
            return !!data;
        } catch (error) {
            console.error('Error checking vibe like:', error);
            return false;
        }
    }

    async getVibeLikesCount(userId) {
        try {
            const { count, error } = await supabaseClient
                .from('user_vibe_likes')
                .select('*', { count: 'exact', head: true })
                .eq('liked_user_id', userId);

            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error('Error getting vibe likes count:', error);
            return 0;
        }
    }

    // ============================================
    // TOP 2 VIBES (Reaction Titles)
    // ============================================

    async getUserTopVibes(userId) {
        try {
            const { data, error } = await supabaseClient
                .rpc('get_user_top_vibes', { user_uuid: userId });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting user top vibes:', error);
            return [];
        }
    }

    // ============================================
    // FRIENDSHIP STATUS
    // ============================================

    async uploadAvatar(userId, file) {
        try {
            if (!file) throw new Error('No file provided for avatar upload.');

            const fileExt = file.name.split('.').pop().toLowerCase();
            const filePath = `${userId}/avatar.${fileExt}`; // e.g., 'user_id/avatar.png'

            // Fetch current avatar_url to delete old one later
            const { data: userData, error: userError } = await supabaseClient
                .from('users')
                .select('avatar_url')
                .eq('id', userId)
                .single();

            if (userError) console.warn('Could not fetch user avatar_url for deletion:', userError.message);

            // Upload new avatar
            const { error: uploadError } = await supabaseClient.storage
                .from('avatars')
                .upload(filePath, file, {
                    cacheControl: '3600', // Cache for 1 hour
                    upsert: true,        // Overwrite if file with same path exists
                    contentType: file.type // Set content type
                });

            if (uploadError) throw uploadError;

            // Get public URL of the uploaded avatar
            const { data: publicUrlData } = supabaseClient.storage
                .from('avatars')
                .getPublicUrl(filePath);

            const newAvatarUrl = publicUrlData.publicUrl;

            // Update user's profile with the new avatar_url
            const { error: updateError } = await supabaseClient
                .from('users')
                .update({ avatar_url: newAvatarUrl })
                .eq('id', userId);

            if (updateError) throw updateError;

            // Delete old avatar if it exists and is different from the new one
            if (userData?.avatar_url && userData.avatar_url !== newAvatarUrl) {
                // Extract the path from the old avatar_url
                const oldFilePath = userData.avatar_url.split('/public/avatars/')[1];
                if (oldFilePath) {
                    const { error: deleteError } = await supabaseClient.storage
                        .from('avatars')
                        .remove([oldFilePath]);

                    if (deleteError) console.warn('Error deleting old avatar:', deleteError.message);
                }
            }

            return newAvatarUrl;

        } catch (error) {
            console.error('Error uploading avatar:', error);
            throw error;
        }
    }

    async getFriendshipStatus(userId, otherUserId) {
        try {
            // Check if already friends
            const { data: friendData, error: friendError } = await supabaseClient
                .from('friends')
                .select('status, user_id, friend_id')
                .or(`and(user_id.eq.${userId},friend_id.eq.${otherUserId}),and(user_id.eq.${otherUserId},friend_id.eq.${userId})`)
                .single();

            if (friendError && friendError.code !== 'PGRST116') throw friendError;

            if (friendData) {
                if (friendData.status === 'accepted') {
                    return 'friends';
                } else if (friendData.status === 'pending') {
                    // Check who sent the request
                    if (friendData.user_id === userId) {
                        return 'pending_sent';
                    } else {
                        return 'pending_received';
                    }
                }
            }

            return 'not_friends';
        } catch (error) {
            console.error('Error getting friendship status:', error);
            return 'not_friends';
        }
    }

    // ============================================
    // POSTS USER REACTED TO
    // ============================================

    async getUserReactedPosts(userId, limit = 50) {
        try {
            const { data, error } = await supabaseClient
                .from('post_reactions')
                .select(`
                    *,
                    post:post_id(
                        *,
                        user:user_id(id, username, name, avatar_url),
                        reactions:post_reactions(reaction_type, user_id)
                    )
                `)
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;

            // Extract unique posts
            const posts = [];
            const seen = new Set();
            
            (data || []).forEach(reaction => {
                if (reaction.post && !seen.has(reaction.post.id)) {
                    seen.add(reaction.post.id);
                    posts.push({
                        ...reaction.post,
                        userReaction: reaction.reaction_type,
                        reactedAt: reaction.created_at
                    });
                }
            });

            return posts;
        } catch (error) {
            console.error('Error getting user reacted posts:', error);
            return [];
        }
    }
}

// --- VIBE ROOMS SERVICE ---
export class VibeRoomService {
    constructor() {}

    // ============================================
    // ROOM CREATION & MANAGEMENT
    // ============================================

    async createVibeRoom(ownerId, roomData) {
        try {
            const { data, error } = await supabaseClient
                .from('channels')
                .insert({
                    name: roomData.name,
                    description: roomData.description,
                    emoji_banner: roomData.emoji || '🌊',
                    cover_image_url: roomData.coverImage,
                    vibe_tags: roomData.tags || [],
                    is_private: roomData.isPrivate || false,
                    rules: roomData.rules,
                    owner_id: ownerId,
                    category: roomData.category || 'general'
                })
                .select()
                .single();

            if (error) throw error;

            // Add owner as first member with 'owner' role
            await this.joinRoom(data.id, ownerId, 'owner');

            return data;
        } catch (error) {
            console.error('Error creating vibe room:', error);
            throw error;
        }
    }

    async updateVibeRoom(roomId, updates) {
        try {
            const { data, error } = await supabaseClient
                .from('channels')
                .update(updates)
                .eq('id', roomId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating vibe room:', error);
            throw error;
        }
    }

    async deleteVibeRoom(roomId) {
        try {
            const { error } = await supabaseClient
                .from('channels')
                .delete()
                .eq('id', roomId);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting vibe room:', error);
            throw error;
        }
    }

    // ============================================
    // ROOM DISCOVERY
    // ============================================

    async getVibeRooms(options = {}) {
        try {
            let query = supabaseClient
                .from('channels')
                .select(`
                    *,
                    owner:owner_id(id, username, name, avatar_url)
                `);

            // Filter by privacy
            if (!options.includePrivate) {
                query = query.eq('is_private', false);
            }

            // Sort by energy score (trending) or created_at (newest)
            if (options.sort === 'trending') {
                query = query.order('energy_score', { ascending: false });
            } else if (options.sort === 'members') {
                query = query.order('member_count', { ascending: false });
            } else {
                query = query.order('created_at', { ascending: false });
            }

            // Limit results
            query = query.limit(options.limit || 50);

            const { data, error } = await query;
            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error getting vibe rooms:', error);
            return [];
        }
    }

    async searchVibeRooms(query, limit = 20) {
        try {
            const { data, error } = await supabaseClient
                .from('channels')
                .select('*')
                .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
                .eq('is_private', false)
                .limit(limit);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error searching vibe rooms:', error);
            return [];
        }
    }

    async getTrendingVibeRooms(limit = 10) {
        return this.getVibeRooms({ sort: 'trending', limit });
    }

    async getSuggestedVibeRooms(userId, limit = 10) {
        try {
            // Get user's vibe tags from their reactions
            const { data: userReactions } = await supabaseClient
                .from('post_reactions')
                .select('reaction_type')
                .eq('user_id', userId)
                .limit(100);

            const userVibes = [...new Set((userReactions || []).map(r => r.reaction_type))];

            // Find rooms with matching tags
            const { data, error } = await supabaseClient
                .from('channels')
                .select('*')
                .eq('is_private', false)
                .contains('vibe_tags', userVibes)
                .limit(limit);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting suggested vibe rooms:', error);
            return [];
        }
    }

    // ============================================
    // ROOM DETAILS
    // ============================================

    async getRoomDetails(roomId) {
        try {
            const { data, error } = await supabaseClient
                .from('channels')
                .select(`
                    *,
                    owner:owner_id(id, username, name, avatar_url)
                `)
                .eq('id', roomId)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error getting room details:', error);
            return null;
        }
    }

    async getRoomPosts(roomId, limit = 50) {
        try {
            const { data, error } = await supabaseClient
                .from('community_posts')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url),
                    reactions:post_reactions(*)
                `)
                .eq('community_id', roomId)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;
            
            // Calculate energy for each post and sort
            const postsWithEnergy = (data || []).map(post => ({
                ...post,
                energy: this.calculatePostEnergy(post)
            }));
            
            return postsWithEnergy.sort((a, b) => b.energy - a.energy);
        } catch (error) {
            console.error('Error getting room posts:', error);
            return [];
        }
    }

    calculatePostEnergy(post) {
        const reactionWeights = {
            heat: 15, wild: 12, mindblown: 10, respect: 8,
            admire: 7, relate: 6, laugh: 5, like: 3,
            dislike: -2, gross: -3, cap: -1
        };

        let reactionPoints = 0;
        (post.reactions || []).forEach(r => {
            reactionPoints += reactionWeights[r.reaction_type] || 1;
        });

        const commentPoints = (post.comment_count || 0) * 5;
        
        const ageHours = (new Date() - new Date(post.created_at)) / (1000 * 60 * 60);
        const agePenalty = ageHours * 2;

        return Math.max(reactionPoints + commentPoints - agePenalty, 0);
    }

    // ============================================
    // MEMBERSHIP & ROLES
    // ============================================

    async joinRoom(roomId, userId, role = 'new') {
        try {
            const { data, error } = await supabaseClient
                .from('community_members')
                .insert({
                    community_id: roomId,
                    user_id: userId,
                    role: role
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error joining room:', error);
            throw error;
        }
    }

    async leaveRoom(roomId, userId) {
        try {
            const { error } = await supabaseClient
                .from('community_members')
                .delete()
                .eq('community_id', roomId)
                .eq('user_id', userId);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error leaving room:', error);
            throw error;
        }
    }

    async isRoomMember(roomId, userId) {
        try {
            const { data, error } = await supabaseClient
                .from('community_members')
                .select('role')
                .eq('community_id', roomId)
                .eq('user_id', userId)
                .single();

            if (error && error.code !== 'PGRST116') throw error;
            return data ? data.role : null;
        } catch (error) {
            console.error('Error checking membership:', error);
            return null;
        }
    }

    async getRoomMembers(roomId, limit = 100) {
        try {
            const { data, error } = await supabaseClient
                .from('community_members')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `)
                .eq('community_id', roomId)
                .order('reputation_score', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting room members:', error);
            return [];
        }
    }

    async updateMemberRole(roomId, userId, newRole) {
        try {
            const { data, error } = await supabaseClient
                .from('community_members')
                .update({ role: newRole })
                .eq('community_id', roomId)
                .eq('user_id', userId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating member role:', error);
            throw error;
        }
    }

    // ============================================
    // REPUTATION SYSTEM
    // ============================================

    async updateReputation(userId, roomId) {
        try {
            // Calculate reputation
            const { data: stats } = await supabaseClient
                .from('community_posts')
                .select('id')
                .eq('user_id', userId)
                .eq('community_id', roomId);
            
            const postCount = (stats || []).length;

            const { data: reactions } = await supabaseClient
                .from('post_reactions')
                .select('*')
                .in('post_id', (stats || []).map(p => p.id));
            
            const reactionCount = (reactions || []).length;

            const { data: comments } = await supabaseClient
                .from('comments')
                .select('*')
                .in('post_id', (stats || []).map(p => p.id));
            
            const commentCount = (comments || []).length;

            const score = (postCount * 10) + (reactionCount * 5) + (commentCount * 3);

            // Update reputation
            const { error } = await supabaseClient
                .from('community_members')
                .update({ reputation_score: score })
                .eq('user_id', userId)
                .eq('community_id', roomId);

            if (error) throw error;
            return score;
        } catch (error) {
            console.error('Error updating reputation:', error);
            return 0;
        }
    }

    getReputationBadge(score) {
        if (score >= 5000) return { icon: '👑', label: 'Legend', class: 'legend' };
        if (score >= 1000) return { icon: '⭐', label: 'Core', class: 'core' };
        if (score >= 500) return { icon: '💫', label: 'Regular', class: 'regular' };
        if (score >= 100) return { icon: '🌟', label: 'Active', class: 'active' };
        return { icon: '🆕', label: 'New', class: 'new' };
    }

    // ============================================
    // CHAT SYSTEM (Simple Polling)
    // ============================================

    async getChatMessages(roomId, limit = 50) {
        try {
            const { data, error } = await supabaseClient
                .from('vibe_room_chat')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `)
                .eq('room_id', roomId)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return (data || []).reverse(); // Return oldest first
        } catch (error) {
            console.error('Error getting chat messages:', error);
            return [];
        }
    }

    async sendChatMessage(roomId, userId, content) {
        try {
            const { data, error } = await supabaseClient
                .from('vibe_room_chat')
                .insert({
                    room_id: roomId,
                    user_id: userId,
                    content: content
                })
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error sending chat message:', error);
            throw error;
        }
    }

    // ============================================
    // MEDIA HUB
    // ============================================

    async addMedia(roomId, userId, mediaData) {
        try {
            const { data, error } = await supabaseClient
                .from('vibe_room_media')
                .insert({
                    room_id: roomId,
                    user_id: userId,
                    title: mediaData.title,
                    media_url: mediaData.url,
                    media_type: mediaData.type,
                    embed_url: mediaData.embedUrl
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error adding media:', error);
            throw error;
        }
    }

    async getRoomMedia(roomId, limit = 50) {
        try {
            const { data, error } = await supabaseClient
                .from('vibe_room_media')
                .select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `)
                .eq('room_id', roomId)
                .order('vote_count', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting room media:', error);
            return [];
        }
    }

    async voteMedia(mediaId, increment = 1) {
        try {
            const { error } = await supabaseClient.rpc('increment_media_votes', {
                media_id: mediaId,
                increment_val: increment
            });

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error voting media:', error);
            return false;
        }
    }

    // ============================================
    // ACTIVITY TRACKING
    // ============================================

    async trackActivity(roomId, userId) {
        try {
            const { error } = await supabaseClient
                .from('vibe_room_activity')
                .upsert({
                    room_id: roomId,
                    user_id: userId,
                    last_active: new Date()
                }, {
                    onConflict: 'room_id,user_id'
                });

            if (error) throw error;
        } catch (error) {
            console.error('Error tracking activity:', error);
        }
    }

    async getActiveUserCount(roomId) {
        try {
            const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
            
            const { count, error } = await supabaseClient
                .from('vibe_room_activity')
                .select('*', { count: 'exact', head: true })
                .eq('room_id', roomId)
                .gte('last_active', fiveMinutesAgo);

            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error('Error getting active count:', error);
            return 0;
        }
    }
}
