/**
 * VIBEHUB UI COMPONENTS
 * Functional templates for views.
 */

const Components = {
    getDominantMood(reactions) {
        if (!reactions || Object.keys(reactions).length === 0) return null;
        let maxCount = 0;
        let dominantMood = null;
        for (const [type, count] of Object.entries(reactions)) {
            if (count > maxCount) {
                maxCount = count;
                dominantMood = type;
            }
        }
        return dominantMood;
    },

    post(p) {
        const mindStates = ['Elevated', 'Deep Focus', 'Creative Flow', 'Zen', 'Hyper-Active'];
        const randomState = mindStates[Math.floor(Math.random() * mindStates.length)];
        const reactions = p.reactions || {};
        const dominantMood = this.getDominantMood(reactions);

        // FIXED: window.App.currentUser was undefined — VibeApp now has a currentUser getter
        const isAdmin = window.App?.getCurrentUser?.()?.role === 'admin';

        return `
            <div class="post-card glass-panel ${p.isSponsored ? 'sponsored-ad' : ''}" data-id="${p.id}" data-user-id="${p.userId}"${dominantMood ? ` data-mood="${dominantMood}"` : ''}>
                ${p.isSponsored ? '<span class="ad-label">Sponsored Vibe</span>' : ''}
                <div class="post-header">
                    <img src="${p.avatar}" class="user-avatar" alt="${p.displayName}" 
                         onclick="window.App.viewProfile('${p.userId}')" 
                         style="cursor: pointer;"
                         onerror="this.src='https://api.dicebear.com/7.x/avataaars/svg?seed=default'">
                    <div class="user-info" onclick="window.App.viewProfile('${p.userId}')" style="cursor: pointer;">
                        <span class="name">${p.displayName} <span class="mind-state" title="Current Neural State">${randomState}</span></span>
                        <span class="handle">@${p.handle} • ${p.timestamp}</span>
                    </div>
                    <div class="post-options">
                        <button class="more-options" onclick="event.stopPropagation(); window.App.showPostMenu('${p.id}')">•••</button>
                    </div>
                </div>
                <div class="post-content">${p.content || ''}</div>
                ${p.media ? `<img src="${p.media}" class="post-media" loading="lazy" onerror="this.style.display='none'">` : ''}
                <div class="post-actions">
                    <div class="reactions-container">
                        <div class="reactions-row row-1">
                            <button class="reaction-btn" data-type="like" title="Like">👍 <span>${reactions.like || 0}</span></button>
                            <button class="reaction-btn" data-type="dislike" title="Dislike">👎 <span>${reactions.dislike || 0}</span></button>
                            <button class="reaction-btn" data-type="gross" title="Gross">🤢 <span>${reactions.gross || 0}</span></button>
                            <button class="reaction-btn" data-type="heat" title="Heat">🔥 <span>${reactions.heat || 0}</span></button>
                            <button class="reaction-btn" data-type="cold" title="Cold">🥶 <span>${reactions.cold || 0}</span></button>
                            <button class="reaction-btn" data-type="wild" title="Wild">🦁 <span>${reactions.wild || 0}</span></button>
                        </div>
                        <div class="reactions-row row-2">
                            <button class="reaction-btn" data-type="mindblown" title="Mind Blown">🤯 <span>${reactions.mindblown || 0}</span></button>
                            <button class="reaction-btn" data-type="respect" title="Respect">🙏 <span>${reactions.respect || 0}</span></button>
                            <button class="reaction-btn" data-type="relate" title="Relate">💯 <span>${reactions.relate || 0}</span></button>
                            <button class="reaction-btn" data-type="cap" title="Cap">🧢 <span>${reactions.cap || 0}</span></button>
                            <button class="reaction-btn" data-type="laugh" title="Laugh">😂 <span>${reactions.laugh || 0}</span></button>
                            <button class="reaction-btn" data-type="admire" title="Admire">✨ <span>${reactions.admire || 0}</span></button>
                        </div>
                    </div>
                    <div class="actions-right">
                        <button class="action-btn action-debate" onclick="window.App.showDebateModal('${p.id}')">🗳️ Debate</button>
                        <button class="action-btn action-comment" onclick="window.App.showCommentModal('${p.id}')">💬 <span>${p.engagement || 0}</span></button>
                    </div>
                </div>
                ${isAdmin ? `
                <div class="admin-controls-inline">
                    <button class="admin-btn admin-btn-ban" onclick="window.App.handleBanUser('${p.userId}')">
                        <span class="admin-icon">🛡️</span> Ban User
                    </button>
                    <button class="admin-btn admin-btn-delete" onclick="window.App.handleDeletePost('${p.id}')">
                        <span class="admin-icon">🗑️</span> Delete Post
                    </button>
                </div>` : ''}
            </div>`;
    },

    room(r) {
        let expiryHtml = '';
        if (r.expires_at) {
            const expiresAt = new Date(r.expires_at);
            const now = new Date();
            const diffMs = expiresAt - now;
            const diffHours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
            const diffMins = Math.max(0, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
            expiryHtml = `<span class="room-expiry ${diffHours < 2 ? 'urgent' : ''}">⏳ ${diffHours}h ${diffMins}m left</span>`;
        }
        
        return `
            <div class="room-card glass-panel animate-slide-up">
                <div class="room-status ${r.is_active ? 'online' : ''}"></div>
                <div class="room-header-info">
                    <h3>${r.name || 'Unnamed Room'}</h3>
                    <span class="room-owner">by ${r.owner?.name || r.owner?.username || 'System'}</span>
                </div>
                <p>${r.message_count || 0} Interactions</p>
                ${expiryHtml ? `<div class="room-meta">${expiryHtml}</div>` : ''}
                <div class="room-avatars">
                    <img src="${r.owner?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + r.id}" class="mini-avatar" alt="">
                </div>
                <button class="btn-primary join-room-btn" onclick="window.App.joinSyncRoom('${r.id}')">Sync In</button>
            </div>`;
    },

    chatMessage(msg) {
        const reactions = msg.reactions || {};
        const reactionBtns = Object.entries(reactions).length > 0 
            ? Object.entries(reactions).slice(0, 3).map(([type, count]) => `<span class="chat-reaction">${this.getReactionEmoji(type)} ${count}</span>`).join('')
            : '';
        
        return `
            <div class="chat-message" data-id="${msg.id}">
                <img src="${msg.senderAvatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + msg.senderId}" class="chat-avatar">
                <div class="chat-message-content">
                    <strong>${msg.senderName || 'User'}</strong>
                    <p>${msg.content}</p>
                    <div class="chat-reactions-row">
                        ${reactionBtns}
                        <button class="add-reaction-btn" onclick="window.App.showChatReactionPicker('${msg.id}')">+</button>
                    </div>
                </div>
            </div>`;
    },

    getReactionEmoji(type) {
        const emojis = {
            like: '👍', dislike: '👎', gross: '🤢', heat: '🔥',
            cold: '🥶', wild: '🦁', mindblown: '🤯', respect: '🙏',
            relate: '💯', cap: '🧢', laugh: '😂', admire: '✨'
        };
        return emojis[type] || '👍';
    },

    getReactionLabel(type) {
        const labels = {
            like: 'Like', dislike: 'Dislike', gross: 'Gross', heat: 'Heat',
            cold: 'Cold', wild: 'Wild', mindblown: 'Mind Blown', respect: 'Respect',
            relate: 'Relate', cap: 'Cap', laugh: 'Laugh', admire: 'Admire'
        };
        return labels[type] || type;
    },

    video(v) {
        return `
            <div class="vibe-video-card glass-panel">
                ${v.video_url
                    ? `<video src="${v.video_url}" loop muted playsinline style="width:100%;border-radius:8px"></video>`
                    : `<div class="video-placeholder">📺 ${v.title || 'Untitled Stream'}</div>`}
                <div class="video-overlay">
                    <div class="video-meta">
                        <h4>${v.title || 'Untitled'}</h4>
                        <p>${v.description || ''}</p>
                    </div>
                    <div class="video-reactions-sidebar">
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${v.id}', 'like')" title="Like">👍</button>
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${v.id}', 'heat')" title="Heat">🔥</button>
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${v.id}', 'wild')" title="Wild">🦁</button>
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${v.id}', 'mindblown')" title="Mindblown">🤯</button>
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${v.id}', 'admire')" title="Admire">✨</button>
                    </div>
                </div>
                <div class="floating-reactions" id="floating-reactions-${v.id}"></div>
            </div>`;
    },

    // FIXED: adminPanel now receives users list and renders it
    // Also: removed "Admin panel loading..." state — component renders fully or not at all
    adminPanel(stats, users = []) {
        return `
            <div class="admin-dashboard animate-fade-in">
                <div class="admin-header">
                    <h2>Neural Network Administration</h2>
                    <p>Central Control Unit for VibeHub Ecosystem</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card glass-panel">
                        <span class="stat-label">Total Consciousnesses</span>
                        <span class="stat-value">${stats.users}</span>
                    </div>
                    <div class="stat-card glass-panel">
                        <span class="stat-label">Active Vibrations</span>
                        <span class="stat-value">${stats.activeNow}</span>
                    </div>
                    <div class="stat-card glass-panel">
                        <span class="stat-label">Neural Signals (Total)</span>
                        <span class="stat-value">${stats.postsToday}</span>
                    </div>
                    <div class="stat-card glass-panel">
                        <span class="stat-label">Pending Reports</span>
                        <span class="stat-value">${stats.reports}</span>
                    </div>
                </div>

                <div class="admin-tools-grid">
                    <div class="tool-section glass-panel">
                        <h3><span class="icon">🔗</span> Neural Link (Account Merge)</h3>
                        <p>Consolidate neural patterns from legacy identities into a single unified stream.</p>
                        <div class="tool-inputs">
                            <input type="email" id="merge-legacy-email" placeholder="Legacy Email" class="login-input" style="margin:5px 0">
                            <input type="text" id="merge-target-username" placeholder="Target Username" class="login-input" style="margin:5px 0">
                            <button class="btn-primary" onclick="window.App.handleAccountMerge()">Initiate Neural Link</button>
                        </div>
                    </div>

                    <div class="tool-section glass-panel">
                        <h3><span class="icon">🛡️</span> Ecosystem Moderation</h3>
                        <p>Direct intervention in the vibe ecosystem.</p>
                        <div class="tool-actions">
                            <button class="btn-secondary" onclick="window.App.showToast('Reports view coming soon')">View Critical Reports</button>
                            <button class="btn-warning" onclick="window.App.showToast('Broadcast sent to all users')">Broadcast Global Vibe</button>
                        </div>
                    </div>
                </div>

                ${users.length > 0 ? `
                <div class="tool-section glass-panel" style="margin-top:20px">
                    <h3><span class="icon">👥</span> User Management</h3>
                    <div style="overflow-x:auto">
                        <table style="width:100%;border-collapse:collapse;font-size:0.85rem">
                            <thead>
                                <tr style="text-align:left;border-bottom:1px solid rgba(255,255,255,0.1)">
                                    <th style="padding:8px">User</th>
                                    <th style="padding:8px">Email</th>
                                    <th style="padding:8px">Role</th>
                                    <th style="padding:8px">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${users.map(u => `
                                <tr style="border-bottom:1px solid rgba(255,255,255,0.05)">
                                    <td style="padding:8px">
                                        <img src="${u.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + u.id}"
                                            style="width:24px;height:24px;border-radius:50%;vertical-align:middle;margin-right:6px">
                                        ${u.name || u.username || 'Unknown'}
                                    </td>
                                    <td style="padding:8px;color:var(--text-secondary)">${u.email || ''}</td>
                                    <td style="padding:8px">
                                        <span class="mind-state">${u.role || 'user'}</span>
                                    </td>
                                    <td style="padding:8px">
                                        ${u.role !== 'admin' ? `<button class="btn-danger btn-small" onclick="window.App.handleBanUser('${u.id}')">Ban</button>` : ''}
                                    </td>
                                </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>` : ''}
            </div>`;
    },

    messagingView(conversations = []) {
        return `
            <div class="messaging-view">
                <div class="conversations-list glass-panel">
                    <h3>Conversations</h3>
                    <div id="conversation-items">
                        ${conversations.length > 0 
                            ? conversations.map(conv => this.conversationItem(conv)).join('')
                            : '<p class="empty-conversations">No conversations yet.</p>'}
                    </div>
                </div>
                <div class="chat-area glass-panel" id="chat-area">
                    <div class="chat-header">
                        <h3 id="chat-partner-name">Select a conversation</h3>
                    </div>
                    <div class="messages-list" id="messages-list">
                        <!-- Messages will be loaded here -->
                        <p class="empty-chat">Start a conversation or select one from the left.</p>
                    </div>
                    <div class="message-input-area hidden" id="message-input-area">
                        <textarea id="message-text" placeholder="Type your message..." rows="1"></textarea>
                        <button id="send-message-btn" class="btn-primary">Send</button>
                    </div>
                </div>
            </div>
        `;
    },

    conversationItem(conv) {
        // Placeholder for conversation item rendering
        // Will be expanded to show last message, unread count, participant names, etc.
        const lastMessageSnippet = conv.last_message ? `: ${conv.last_message.content.substring(0, 30)}...` : '';
        const participantNames = conv.participants ? conv.participants.map(p => p.username || p.display_name).join(', ') : 'Unknown Participants';

        return `
            <div class="conversation-item" data-conversation-id="${conv.id}" onclick="window.App.selectConversation('${conv.id}')">
                <div class="conversation-info">
                    <span class="conversation-title">${participantNames}</span>
                    <span class="conversation-snippet">${lastMessageSnippet}</span>
                </div>
                ${conv.unread_count ? `<span class="unread-badge">${conv.unread_count}</span>` : ''}
            </div>
        `;
    },

    // Comment component with nested replies support
    comment(c, level = 0) {
        const reactions = c.reactions || {};
        const hasReplies = c.replies && c.replies.length > 0;
        const marginLeft = level > 0 ? `style="margin-left: ${level * 40}px"` : '';
        
        let repliesHtml = '';
        if (hasReplies) {
            repliesHtml = `
                <div class="comment-replies">
                    ${c.replies.map(reply => this.comment(reply, level + 1)).join('')}
                </div>
            `;
        }
        
        return `
            <div class="comment-card" data-id="${c.id}" ${marginLeft}>
                <img src="${c.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + c.userId}" 
                     class="comment-avatar" alt="${c.displayName}">
                <div class="comment-body">
                    <div class="comment-header">
                        <strong>${c.displayName || 'User'}</strong>
                        <span class="comment-time">${c.timestamp || ''}</span>
                    </div>
                    <div class="comment-text">${c.content || ''}</div>
                    ${c.audioUrl ? `<audio controls src="${c.audioUrl}" style="width:100%;margin:8px 0"></audio>` : ''}
                    <div class="comment-actions">
                        <div class="reactions-row">
                            <button class="reaction-btn" data-type="like">👍 <span>${reactions.like || 0}</span></button>
                            <button class="reaction-btn" data-type="dislike">👎 <span>${reactions.dislike || 0}</span></button>
                            <button class="reaction-btn" data-type="gross">🤢 <span>${reactions.gross || 0}</span></button>
                            <button class="reaction-btn" data-type="heat">🔥 <span>${reactions.heat || 0}</span></button>
                            <button class="reaction-btn" data-type="cold">🥶 <span>${reactions.cold || 0}</span></button>
                            <button class="reaction-btn" data-type="wild">🦁 <span>${reactions.wild || 0}</span></button>
                            <button class="reaction-btn" data-type="mindblown">🤯 <span>${reactions.mindblown || 0}</span></button>
                            <button class="reaction-btn" data-type="respect">🙏 <span>${reactions.respect || 0}</span></button>
                            <button class="reaction-btn" data-type="relate">💯 <span>${reactions.relate || 0}</span></button>
                            <button class="reaction-btn" data-type="cap">🧢 <span>${reactions.cap || 0}</span></button>
                            <button class="reaction-btn" data-type="laugh">😂 <span>${reactions.laugh || 0}</span></button>
                            <button class="reaction-btn" data-type="admire">✨ <span>${reactions.admire || 0}</span></button>
                        </div>
                        <button class="action-btn" onclick="window.App.showReplyModal('${c.id}')">Reply</button>
                    </div>
                    ${repliesHtml}
                </div>
            </div>`;
    },

    // Comments modal HTML
    commentsModal(postId, comments = []) {
        return `
            <div class="comments-modal">
                <div class="modal-header">
                    <h2>Vibe Responses</h2>
                    <button onclick="window.App.closeModal()" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer">✕</button>
                </div>
                <div class="comments-list" id="comments-list">
                    ${comments.length > 0 
                        ? comments.map(c => Components.comment(c)).join('') 
                        : '<p class="empty-comments">No responses yet. Be the first!</p>'}
                </div>
                <div class="comment-input-area">
                    <img src="${window.App?.getCurrentUser?.()?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}" 
                         class="comment-avatar-input">
                    <div style="flex:1">
                        <textarea id="comment-text" placeholder="Add your response..." rows="2"></textarea>
                        <div class="comment-input-actions">
                            <label class="btn-secondary" style="cursor:pointer;padding:4px 8px;font-size:0.8rem">
                                🎤 Upload
                                <input type="file" accept="audio/*" id="comment-audio" style="display:none">
                            </label>
                            <button class="btn-secondary" style="padding:4px 8px;font-size:0.8rem" onclick="window.App.startCommentAudioRecording('${postId}')">
                                🎤 Record
                            </button>
                            <label class="btn-secondary" style="cursor:pointer;padding:4px 8px;font-size:0.8rem">
                                📹 Upload
                                <input type="file" accept="video/*" id="comment-video" style="display:none">
                            </label>
                            <button class="btn-secondary" style="padding:4px 8px;font-size:0.8rem" onclick="window.App.startCommentVideoRecording('${postId}')">
                                📹 Record
                            </button>
                            <button class="btn-primary" onclick="window.App.submitComment('${postId}')">Respond</button>
                        </div>
                    </div>
                </div>
            </div>`;
    },

    // Friend card component
    friendCard(friend, isPending = false) {
        const friendId = friend.friendId || friend.requestId;
        return `
            <div class="friend-card glass-panel" data-id="${friendId}">
                <img src="${friend.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + friendId}" 
                     class="friend-avatar" alt="${friend.name || friend.username}">
                <div class="friend-info">
                    <strong>${friend.name || friend.username || 'User'}</strong>
                    <p class="text-dim">@${friend.username || 'user'}</p>
                </div>
                <div class="friend-actions">
                    ${isPending 
                        ? `<button class="btn-primary btn-small" onclick="window.App.acceptFriend('${friend.requestId}')">Accept</button>
                           <button class="btn-secondary btn-small" onclick="window.App.rejectFriend('${friend.requestId}')">Decline</button>`
                        : `<button class="btn-vibe btn-small" onclick="window.App.sendVibeSignal('${friendId}')" title="Send Vibe">⚡</button>
                           <button class="btn-secondary btn-small" onclick="window.App.unfriend('${friendId}')">Remove</button>
                           <button class="btn-primary btn-small" onclick="window.App.startMessage('${friendId}')">Message</button>
                           <button class="btn-primary btn-small" onclick="window.App.navigateToProfile('${friendId}')">View</button>`
                    }
                </div>
            </div>`;
    },

    // User search result card (for adding friends)
    userSearchCard(user) {
        return `
            <div class="friend-card glass-panel" data-id="${user.id}">
                <img src="${user.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.id}" 
                     class="friend-avatar" alt="${user.name || user.username}">
                <div class="friend-info">
                    <strong>${user.name || user.username || 'User'}</strong>
                    <p class="text-dim">@${user.username || 'user'}</p>
                </div>
                <div class="friend-actions">
                    <button class="btn-primary btn-small" onclick="window.App.sendFriendRequest('${user.id}')">Add Friend</button>
                </div>
            </div>`;
    },

    // Top Eight component
    topEight(users) {
        const emptySlots = 8 - users.length;
        return `
            <div class="top-eight glass-panel">
                <h3>Top Eight</h3>
                <div class="top-eight-grid">
                    ${users.map(u => `
                        <div class="top-eight-slot filled" onclick="window.App.navigateToProfile('${u.id}')">
                            <img src="${u.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + u.id}" 
                                 alt="${u.username}">
                            <span class="top-eight-name">${u.username}</span>
                        </div>
                    `).join('')}
                    ${Array(emptySlots).fill(0).map(() => `
                        <div class="top-eight-slot empty">
                            <span>+</span>
                        </div>
                    `).join('')}
                </div>
            </div>`;
    },

    // Debate Room Components
    debateRoom(debate, stats, userSide = null) {
        const sideAPercent = stats.total_participants > 0 ? Math.round((stats.side_a_count / stats.total_participants) * 100) : 50;
        const sideBPercent = 100 - sideAPercent;
        
        return `
            <div class="debate-room glass-panel">
                <div class="debate-header">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
                        <h2 class="debate-title">${debate.title}</h2>
                        ${debate.created_by === window.App?.getCurrentUser?.()?.id ? `<button class="btn-danger btn-small" onclick="window.App.closeDebateRoom('${debate.id}')" title="Close this debate" style="font-size:0.75rem;padding:4px 12px;flex-shrink:0">Close Debate</button>` : ''}
                    </div>
                    <p class="debate-description">${debate.description || 'Join the debate!'}</p>
                    <div class="debate-stats">
                        <div class="stat-bar">
                            <div class="stat-segment side-a" style="width: ${sideAPercent}%"></div>
                            <div class="stat-segment side-b" style="width: ${sideBPercent}%"></div>
                        </div>
                        <div class="stat-labels">
                            <span class="side-a-label">${debate.side_a_label}: ${stats.side_a_count}</span>
                            <span class="total-participants">${stats.total_participants} participants</span>
                            <span class="side-b-label">${debate.side_b_label}: ${stats.side_b_count}</span>
                        </div>
                    </div>
                </div>
                
                ${!userSide ? `
                    <div class="debate-join-prompt">
                        <p>Choose your side to participate:</p>
                        <div class="debate-sides">
                            <button class="btn-debate-side side-a" onclick="window.App.joinDebateSide('${debate.id}', 'a')">
                                <span class="side-emoji">🅰️</span>
                                <span class="side-name">${debate.side_a_label}</span>
                            </button>
                            <button class="btn-debate-side side-b" onclick="window.App.joinDebateSide('${debate.id}', 'b')">
                                <span class="side-emoji">🅱️</span>
                                <span class="side-name">${debate.side_b_label}</span>
                            </button>
                        </div>
                    </div>
                ` : `
                    <div class="debate-your-side">
                        <p>You're on <strong>${userSide === 'a' ? debate.side_a_label : debate.side_b_label}</strong></p>
                        <button class="btn-secondary btn-small" onclick="window.App.switchDebateSide('${debate.id}')">Switch Side</button>
                    </div>
                `}
            </div>`;
    },

    debateComments(comments, side, voteCounts = {}) {
        if (!comments || comments.length === 0) {
            return `<div class="debate-empty"><p>No comments on this side yet. Be the first!</p></div>`;
        }
        
        return `
            <div class="debate-comments-side ${side}">
                ${comments.map(c => {
                    const votes = voteCounts[c.id] || { upvotes: 0, downvotes: 0, score: 0 };
                    return `
                    <div class="debate-comment">
                        <img src="${c.users?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + c.user_id}" 
                             class="debate-comment-avatar" alt="${c.users?.name || 'User'}">
                        <div class="debate-comment-body">
                            <div class="debate-comment-header">
                                <strong>${c.users?.name || c.users?.username || 'User'}</strong>
                                <span class="comment-time">${new Date(c.created_at).toLocaleString()}</span>
                            </div>
                            <p class="debate-comment-text">${c.text}</p>
                            <div class="debate-comment-votes">
                                <button class="vote-btn upvote" onclick="event.stopPropagation(); window.App.voteDebateComment('${c.id}', 1)" title="Upvote">&#9650;</button>
                                <span class="vote-score ${votes.score > 0 ? 'positive' : votes.score < 0 ? 'negative' : ''}">${votes.score || 0}</span>
                                <button class="vote-btn downvote" onclick="event.stopPropagation(); window.App.voteDebateComment('${c.id}', -1)" title="Downvote">&#9660;</button>
                            </div>
                        </div>
                    </div>
                `}).join('')}
            </div>`;
    },

    debateModal(postId, debate = null) {
        return `
            <div class="debate-modal">
                <div class="modal-header">
                    <h2>${debate ? debate.title : 'Start a Debate'}</h2>
                    <button onclick="window.App.closeModal()" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer">✕</button>
                </div>
                ${!debate ? `
                    <div class="debate-create-form" style="padding:20px">
                        <input type="text" id="debate-title" placeholder="Debate topic..." 
                               style="width:100%;padding:12px;margin-bottom:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main)">
                        <textarea id="debate-description" placeholder="Describe the debate..." rows="3"
                                  style="width:100%;padding:12px;margin-bottom:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main);resize:vertical"></textarea>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
                            <input type="text" id="debate-side-a" placeholder="Side A label" value="Side A"
                                   style="padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main)">
                            <input type="text" id="debate-side-b" placeholder="Side B label" value="Side B"
                                   style="padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main)">
                        </div>
                        <button class="btn-primary" style="width:100%" onclick="window.App.createDebateRoom('${postId}')">Start Debate</button>
                    </div>
                ` : `
                    <div id="debate-content" style="padding:20px">
                        <div class="debate-loading">Loading debate...</div>
                    </div>
                `}
            </div>`;
    }
};

export default Components;
