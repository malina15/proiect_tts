<script>
// SettingsView.vue — account settings screen at /users/:id/settings.
// Only the owner of the account should reach this page (protected by the gear icon in ProfileView).
//
// Two actions:
//   modifyNickname() → PUT /users/:id  { nickname }   — changes the display name (3–16 chars)
//   uploadAvatar()   → PUT /users/:id/photo (raw binary) — updates the profile picture
//
// The avatar preview is shown immediately using a local object URL so the user sees feedback
// before the next page load refreshes the image from the server.
export default {
	data: function () {
		return {
			errormsg: null,            // error shown via <ErrorMsg> if any API call fails
			nickname: "",              // v-model for the new nickname input
			avatarPreviewUrl: null,    // local object URL for instant profile photo preview
		}
	},

	methods:{
		// Sends the new nickname to the backend. Clears the input on success.
		async modifyNickname(){
			try{
				// PUT /users/:id — updates the nickname; returns 204 on success, 409 if already taken
				await this.$axios.put("/users/" + this.$route.params.id, {
					nickname: this.nickname,
				})
				this.nickname = ""
			}catch (e){
				this.errormsg = e.toString();
			}
		},
		// Reads the selected image file as an ArrayBuffer and uploads it as a raw binary body.
		// A local preview URL is shown immediately without waiting for the next server response.
		async uploadAvatar(){
			try{
				this.errormsg = null;
				let fileInput = document.getElementById('avatarUploader')
				const file = fileInput.files[0];
				if (!file) return;

				const reader = new FileReader();
				reader.readAsArrayBuffer(file);

				reader.onload = async () => {
					// PUT /users/:id/photo — raw binary body; Content-Type must be image/jpeg or image/png
					await this.$axios.put("/users/" + this.$route.params.id + "/photo", reader.result, {
						headers: { 'Content-Type': file.type },
					})
					// Show local preview immediately so the user has visual confirmation
					this.avatarPreviewUrl = URL.createObjectURL(file)
				};
			}catch (e){
				this.errormsg = e.toString();
			}
		},
	},

}
</script>

<template>
	<div class="container-fluid">
		<div class="row">
			<div class="col d-flex justify-content-center mb-2">
				<h1>{{ this.$route.params.id }}'s Settings</h1>
			</div>
		</div>

		<div class="row ">
			<div class="col-12 d-flex justify-content-center">
				<p class="me-1" style="color: var(--color-red-danger);">[Disclaimer] </p> <p> A user has this structure: </p> <p class="ms-1 me-1" style="color: green;">nickname</p> <p> @identifier. </p>
			</div>
			<div class="col-12 d-flex justify-content-center">
				<p>It's only possible to modify the part before the @</p> (the <p class="ms-1 me-1" style="color: green;">nickname</p>) <p>and not the one after (the identifier of the user) </p>
			</div>
			<div class="col-12 d-flex justify-content-center">
				<p>Username has been intepreted as a nickname (they're the same thing).  </p>
			</div>
		</div>

		<div class="row mt-2">
			<div class="col d-flex justify-content-center">
				<div class="input-group mb-3 w-25">
					<input
						type="text"
						class="form-control w-25"
						placeholder="Your new nickname..."
						maxlength="16"
						minlength="3"
						v-model="nickname"
					/>
					<div class="input-group-append">
						<button class="btn btn-outline-secondary" 
						@click="modifyNickname"
						:disabled="nickname === null || nickname.length >16 || nickname.length <3 || nickname.trim().length===0">
						Modify</button>
					</div>
				</div>
			</div>
		</div>

		<div class="row mt-3">
			<div class="col d-flex justify-content-center">
				<div class="d-flex flex-column align-items-center">
					<label class="mb-2"><strong>Profile photo</strong></label>
					<input id="avatarUploader" type="file" accept="image/png,image/jpeg" class="form-control mb-2" style="max-width: 320px;">
					<button class="btn btn-outline-secondary mb-3" @click="uploadAvatar">Upload</button>
					<img v-if="avatarPreviewUrl" :src="avatarPreviewUrl" alt="Profile photo preview" style="max-width: 160px; max-height: 160px; border-radius: 50%;">
				</div>
			</div>
		</div>

		<div class="row" >
			<div v-if="nickname.trim().length>0" class="col d-flex justify-content-center">
				Preview: {{nickname}} @{{ this.$route.params.id }}
			</div>
		</div>

		<div class="row">
			<ErrorMsg v-if="errormsg" :msg="errormsg"></ErrorMsg>
		</div>
	</div>
	
</template>

<style>
</style>
