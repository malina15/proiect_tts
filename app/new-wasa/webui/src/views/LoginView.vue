<script>
// LoginView.vue — first screen shown to unauthenticated users.
// Logic:
//   1. On mount: if a token already exists in localStorage, skip directly to /chats.
//   2. The user types a name (3–16 chars). The submit button is disabled until the constraint is met.
//   3. POST /session sends the name; the backend returns an identifier (existing or newly created).
//   4. The identifier is saved to localStorage as 'token' and used as the Bearer token for all future requests.
export default {
	data: function() {
		return {
			errormsg: null,   // holds error message text shown by <ErrorMsg> component
			identifier: "",   // v-model bound to the name input field
			disabled: true,   // legacy flag (button disabled state is now computed inline in template)
		}
	},
	methods: {
		async login() {
			this.errormsg = null;
			try {
				// POST /session — login if name exists, auto-register if it doesn't
				let response = await this.$axios.post("/session",{
					name: this.identifier.trim()
				});

				// Save the opaque 16-char identifier; used as Bearer token in all subsequent requests
				localStorage.setItem('token', response.data.identifier);
				this.$router.replace("/chats")
				this.$emit('updatedLoggedChild', true)

			} catch (e) {
				this.errormsg = e.toString();
			}
		},
	},
	mounted(){
		// If already logged in (token present), skip the login screen
		if (localStorage.getItem('token')){
			this.$router.replace("/chats")
		}
	},

}
</script>

<template>
	<div class="container-fluid h-100 m-0 p-0 login">

		<div class="row ">
			<div class="col">
				<ErrorMsg v-if="errormsg" :msg="errormsg"></ErrorMsg>
			</div>
		</div>

		<div class="row h-100 w-100 m-0">
			
			<form @submit.prevent="login" class="d-flex flex-column align-items-center justify-content-center p-0">

				<div class="row mt-2 mb-3 border-bottom">
					<div class="col">
                        <h2 class="login-title">WASAphoto Login</h2>
					</div>
				</div>

				<div class="row mt-2 mb-3">
					<div class="col">
						<input 
						type="text" 
						class="form-control" 
						v-model="identifier" 
						maxlength="16"
						minlength="3"
						placeholder="Your name" />
					</div>
				</div>

				<div class="row mt-2 mb-5 ">
					<div class="col ">
						<button class="btn btn-dark" :disabled="identifier == null || identifier.length >16 || identifier.length <3 || identifier.trim().length<3"> 
						Register/Login 
						</button>
					</div>
				</div>
			</form>
		</div>
	</div>
</template>

<style>
.login {
    background: linear-gradient(135deg, var(--pf-bg), var(--pf-surface));
    height: 100vh;
}

.login-title {
    color: var(--pf-text);
}
</style>
