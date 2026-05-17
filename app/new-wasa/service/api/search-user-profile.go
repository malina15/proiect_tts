// search-user-profile.go — handles GET /users?id=<prefix>.
// Searches users whose id or nickname starts with the given prefix.
// Users who have banned the requester are excluded from results.
// Returns an empty JSON array (not null) when there are no matches.
package api

import (
	"encoding/json"
	"net/http"
	"new-wasa/service/api/reqcontext"

	"github.com/julienschmidt/httprouter"
)

// getUsersQuery searches for users matching the ?id= query parameter prefix and returns a JSON array of CompleteUser.
func (rt *_router) getUsersQuery(w http.ResponseWriter, r *http.Request, ps httprouter.Params, ctx reqcontext.RequestContext) {

	w.Header().Set("Content-Type", "application/json")

	// Get the user identifier (from Bearer)
	identifier := extractBearer(r.Header.Get("Authorization"))

	// If the user is not logged in then respond with a 403 http status
	if identifier == "" {
		w.WriteHeader(http.StatusForbidden)
		return
	}

	// Extract the query parameter from the URL
	identificator := r.URL.Query().Get("id")

	// Search the user in the database (with the query parameter as a filter)
	res, err := rt.db.SearchUser(User{IdUser: identifier}.ToDatabase(), User{IdUser: identificator}.ToDatabase())
	if err != nil {
		// In this case, there's an error coming from the database. Return an empty json
		w.WriteHeader(http.StatusInternalServerError)
		ctx.Logger.WithError(err).Error("Database has encountered an error")
		// controllaerrore
		_ = json.NewEncoder(w).Encode([]User{})
		return
	}

	w.WriteHeader(http.StatusOK)

	// Send the output to the user. Instead of giving null for no matches return and empty slice of Users
	if len(res) == 0 {
		// controllaerrore
		_ = json.NewEncoder(w).Encode([]User{})
		return
	}
	// controllaerrore
	_ = json.NewEncoder(w).Encode(res)
}
