// remove-ban.go — handles DELETE /users/:id/banned_users/:banned_id.
// Removes the ban: from now on, the previously banned user can interact again with the banner.
// Note: unlike banning, unbanning does NOT automatically restore the previous follow relationship.
package api

import (
	"net/http"
	"new-wasa/service/api/reqcontext"

	"github.com/julienschmidt/httprouter"
)

// deleteBan removes a user from the requester's ban list.
func (rt *_router) deleteBan(w http.ResponseWriter, r *http.Request, ps httprouter.Params, ctx reqcontext.RequestContext) {

	bearerToken := extractBearer(r.Header.Get("Authorization"))
	pathId := ps.ByName("id")
	userToUnban := ps.ByName("banned_id")

	// Check the user's identity for the operation
	valid := validateRequestingUser(pathId, bearerToken)
	if valid != 0 {
		w.WriteHeader(valid)
		return
	}

	// Users can't ban themselfes so this action shouldn't be possible. In order to avoid
	// making any useless operation terminate here the execution of the function
	if userToUnban == bearerToken {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	// Remove the follower in the db via db function
	err := rt.db.UnbanUser(
		User{IdUser: pathId}.ToDatabase(),
		User{IdUser: userToUnban}.ToDatabase())
	if err != nil {
		ctx.Logger.WithError(err).Error("remove-ban: error executing delete query")
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	// Respond with 204 http status
	w.WriteHeader(http.StatusNoContent)
}
