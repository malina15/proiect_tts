package api

import (
	"net/http"
)

// Handler registers all HTTP routes and returns the configured router.
// All routes pass through rt.wrap(), which injects a RequestContext (UUID + logger) per request.
// Authentication is Bearer-token based: the token is the user's opaque 16-char identifier stored in localStorage.
// Group peers are identified by the prefix "g-<id>" in :peer path parameters (e.g., "g-3").
func (rt *_router) Handler() http.Handler {

	// ── Auth ──────────────────────────────────────────────────────────────────
	// POST /session  →  login or auto-register by name; returns the user identifier
	rt.router.POST("/session", rt.wrap(rt.sessionHandler))

	// ── User search ───────────────────────────────────────────────────────────
	// GET /users?search=<query>  →  search users by nickname/id prefix
	rt.router.GET("/users", rt.wrap(rt.getUsersQuery))

	// ── User profile ──────────────────────────────────────────────────────────
	// PUT  /users/:id         →  update nickname (only own account)
	// GET  /users/:id         →  get full profile (followers, following, posts)
	// PUT  /users/:id/photo   →  upload profile picture (binary body, jpeg/png)
	// GET  /users/:id/photo   →  serve profile picture
	rt.router.PUT("/users/:id", rt.wrap(rt.putNickname))
	rt.router.GET("/users/:id", rt.wrap(rt.getUserProfile))
	rt.router.PUT("/users/:id/photo", rt.wrap(rt.setMyPhoto))
	rt.router.GET("/users/:id/photo", rt.wrap(rt.getUserPhoto))

	// ── Ban ───────────────────────────────────────────────────────────────────
	// PUT    /users/:id/banned_users/:banned_id  →  ban a user (also removes mutual follows)
	// DELETE /users/:id/banned_users/:banned_id  →  unban a user
	rt.router.PUT("/users/:id/banned_users/:banned_id", rt.wrap(rt.putBan))
	rt.router.DELETE("/users/:id/banned_users/:banned_id", rt.wrap(rt.deleteBan))

	// ── Follow ────────────────────────────────────────────────────────────────
	// PUT    /users/:id/followers/:follower_id  →  follow user :id (follower_id must equal bearer)
	// DELETE /users/:id/followers/:follower_id  →  unfollow user :id
	rt.router.PUT("/users/:id/followers/:follower_id", rt.wrap(rt.putFollow))
	rt.router.DELETE("/users/:id/followers/:follower_id", rt.wrap(rt.deleteFollow))

	// ── Home stream ───────────────────────────────────────────────────────────
	// GET /users/:id/home  →  feed of photos from followed users (fallback: recent public posts)
	rt.router.GET("/users/:id/home", rt.wrap(rt.getHome))

	// ── Direct & group chat ───────────────────────────────────────────────────
	// GET    /users/:id/chats                                     →  list conversations (direct + groups)
	// GET    /users/:id/chats/:peer/messages                      →  list messages in conversation (marks as read)
	// POST   /users/:id/chats/:peer/messages                      →  send a message
	// DELETE /users/:id/chats/:peer/messages/:message_id          →  delete own message
	// POST   /users/:id/chats/:peer/messages/:message_id/comments →  add emoji reaction to message
	// DELETE /users/:id/chats/:peer/messages/:message_id/comments →  remove emoji reaction
	// POST   /users/:id/chats/:peer/messages/:message_id/forward  →  forward message to another conversation
	rt.router.GET("/users/:id/chats", rt.wrap(rt.listChats))
	rt.router.GET("/users/:id/chats/:peer/messages", rt.wrap(rt.listMessages))
	rt.router.POST("/users/:id/chats/:peer/messages", rt.wrap(rt.sendMessage))
	rt.router.DELETE("/users/:id/chats/:peer/messages/:message_id", rt.wrap(rt.deleteMessage))
	rt.router.POST("/users/:id/chats/:peer/messages/:message_id/comments", rt.wrap(rt.commentMessage))
	rt.router.DELETE("/users/:id/chats/:peer/messages/:message_id/comments", rt.wrap(rt.uncommentMessage))
	rt.router.POST("/users/:id/chats/:peer/messages/:message_id/forward", rt.wrap(rt.forwardMessage))

	// ── Groups ────────────────────────────────────────────────────────────────
	// POST   /users/:id/groups                    →  create a new group (creator is auto-added)
	// PUT    /groups/:group_id/members/:member_id →  add a member (only existing members can do this)
	// DELETE /groups/:group_id/members/:member_id →  leave / remove self from group
	// PUT    /groups/:group_id                    →  rename group (any member)
	// PUT    /groups/:group_id/photo              →  set group photo (binary body, jpeg/png)
	// GET    /groups/:group_id/photo              →  serve group photo
	rt.router.POST("/users/:id/groups", rt.wrap(rt.createGroup))
	rt.router.PUT("/groups/:group_id/members/:member_id", rt.wrap(rt.addToGroup))
	rt.router.DELETE("/groups/:group_id/members/:member_id", rt.wrap(rt.leaveGroup))
	rt.router.PUT("/groups/:group_id", rt.wrap(rt.setGroupName))
	rt.router.PUT("/groups/:group_id/photo", rt.wrap(rt.setGroupPhoto))
	rt.router.GET("/groups/:group_id/photo", rt.wrap(rt.getGroupPhoto))

	// ── Photos ────────────────────────────────────────────────────────────────
	// POST   /users/:id/photos/:photo_id  →  upload a photo (binary body, jpeg/png); returns Photo object
	// DELETE /users/:id/photos/:photo_id  →  delete own photo (cascades likes & comments)
	// GET    /users/:id/photos/:photo_id  →  serve the photo file from disk
	rt.router.POST("/users/:id/photos", rt.wrap(rt.postPhoto))
	rt.router.DELETE("/users/:id/photos/:photo_id", rt.wrap(rt.deletePhoto))
	rt.router.GET("/users/:id/photos/:photo_id", rt.wrap(rt.getPhoto))

	// ── Comments ──────────────────────────────────────────────────────────────
	// POST   /users/:id/photos/:photo_id/comments/:comment_id  →  post a comment on a photo
	// DELETE /users/:id/photos/:photo_id/comments/:comment_id  →  delete own comment (or photo owner deletes any)
	rt.router.POST("/users/:id/photos/:photo_id/comments", rt.wrap(rt.postComment))
	rt.router.DELETE("/users/:id/photos/:photo_id/comments/:comment_id", rt.wrap(rt.deleteComment))

	// ── Likes ─────────────────────────────────────────────────────────────────
	// PUT    /users/:id/photos/:photo_id/likes/:like_id  →  like a photo (like_id must equal bearer)
	// DELETE /users/:id/photos/:photo_id/likes/:like_id  →  unlike a photo
	rt.router.PUT("/users/:id/photos/:photo_id/likes/:like_id", rt.wrap(rt.putLike))
	rt.router.DELETE("/users/:id/photos/:photo_id/likes/:like_id", rt.wrap(rt.deleteLike))

	// ── Health ────────────────────────────────────────────────────────────────
	// GET /liveness  →  returns 200 OK if the service is alive (no auth required)
	rt.router.GET("/liveness", rt.liveness)

	return rt.router
}
