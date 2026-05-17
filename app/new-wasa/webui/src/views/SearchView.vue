<script>
// SearchView.vue — user search screen at /search.
// The 'searchValue' prop is passed down from App.vue / Navbar as the user types.
// A watcher triggers loadSearchedUsers() on every keystroke.
// Certain characters (?, _) are excluded from searches to avoid SQL LIKE issues in the backend.
// Results are rendered as <UserMiniCard> components; clicking one navigates to that user's profile.
export default {
	data: function() {
		return {
			users: [],      // array of CompleteUser objects matching the search prefix
			errormsg: null, // error displayed via <ErrorMsg> if the API call fails
		}
	},

	props: ['searchValue'],  // search query string provided by the parent (Navbar)

	// Re-run the search whenever the parent updates the searchValue prop
	watch:{
		searchValue: function(){
			this.loadSearchedUsers()
		},
	},

	methods:{
		// Calls GET /users?id=<prefix> and populates the results list.
		// Skips the call for empty or special-character queries to avoid unnecessary requests.
		async loadSearchedUsers(){
			this.errormsg = null;
			if (
				this.searchValue === undefined ||
				this.searchValue === "" ||
				this.searchValue.includes("?") ||
				this.searchValue.includes("_")){
				this.users = []
				return
			}
			try {
				// GET /users?id=<prefix> — returns users whose id or nickname starts with searchValue
				let response = await this.$axios.get("/users", {
					params: {
						id: this.searchValue,
					},
				});
				this.users = response.data

			} catch (e) {
				this.errormsg = e.toString();
			}
		},

		// Navigate to the clicked user's profile page
		goToProfile(profileId){
			this.$router.replace("/users/" + profileId)
		}
	},

	async mounted(){
		// Check if the user is logged
		if (!localStorage.getItem('token')){
			this.$router.replace("/login")
		}
		await this.loadSearchedUsers()
		
	},
}
</script>

<template>
	<div class="container-fluid h-100 ">
		<UserMiniCard v-for="(user,index) in users" 
		:key="index"
		:identifier="user.user_id" 
		:nickname="user.nickname" 
		@clickedUser="goToProfile"/>

		<p v-if="users.length == 0" class="no-result-text d-flex justify-content-center"> No users found.</p>

		<ErrorMsg v-if="errormsg" :msg="errormsg"></ErrorMsg>
	</div>
</template>

<style>

.no-result-text{
	color: white;
	font-style: italic;
}
</style>
