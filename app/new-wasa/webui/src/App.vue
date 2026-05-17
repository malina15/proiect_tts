<script setup>
// App.vue — root component; wraps the entire application.
// Owns the global 'logged' flag and the 'searchValue' string that is passed down to SearchView.
// The Navbar is shown only when logged=true; it emits events upward that are handled here.
import { RouterLink, RouterView } from 'vue-router'
</script>
<script>
export default {
	data(){
		return{
			logged: false,        // controls Navbar visibility; set to true when a token exists
			searchValue: "",      // search query updated by Navbar, forwarded to SearchView as a prop
		}
	},
	methods:{
		// Called when the Navbar emits 'logoutNavbar'; clears auth state and redirects to login
		logout(newValue){
			this.logged = newValue
			this.$router.replace("/login")
		},
		// Called by LoginView via 'updatedLoggedChild' after a successful login
		updateLogged(newLogged){
			this.logged = newLogged
		},
		// Generic route-change handler used by child components via 'requestUpdateView'
		updateView(newRoute){
			this.$router.replace(newRoute)
		},
		// Called by Navbar on search; stores the query and navigates to /search
		search(queryParam){
			this.searchValue = queryParam
			this.$router.replace("/search")
		},
	},

	created(){
		// On the very first app start, clear any stale localStorage entries from a previous session
		if (!localStorage.getItem('notFirstStart')){
			localStorage.clear()
			localStorage.setItem('notFirstStart', true)
		}
	},

	mounted(){
		// If a token is already present (returning user), mark as logged in; otherwise go to login
		if (!localStorage.getItem('token')){
			this.$router.replace("/login")
		}else{
			this.logged = true
		}
	},
}
</script>

<template>
    <div class="container-fluid">
		<div class="row">
			<div class="col p-0">
          <main>
					<Navbar v-if="logged" 
					@logoutNavbar="logout" 
					@requestUpdateView="updateView"
					@searchNavbar="search"/>

					<RouterView 
					@updatedLoggedChild="updateLogged" 
					@requestUpdateView="updateView"
					:searchValue="searchValue"/>

            <footer class="py-3 px-4 text-center" style="opacity:.7;">
              <small>WASAphoto • photo sharing (with optional messaging)</small>
            </footer>
				</main>
			</div>
		</div>
	</div>
</template>

<style>
</style>
