<script>
// HomeView.vue — the main photo feed ("stream") screen.
//
// Loaded on mount via GET /users/:id/home which returns photos from followed users.
// Fallback: if the feed is empty, loads own profile posts so the page is never blank.
// Listens to two custom window events:
//   'stream:refresh'   — triggers a full reload (e.g., after a follow/unfollow)
//   'stream:new-photo' — prepends a newly uploaded photo without an extra network request
// Both listeners are removed in beforeUnmount to avoid stale references.
export default {
	data: function () {
		return {
			errormsg: null,  // error displayed via <ErrorMsg> if the API call fails
			photos: [],      // array of Photo objects (comments + likes arrays embedded)
		}
	},

	methods: {
		// Loads the home stream; falls back to own posts if the stream is empty.
		async loadStream() {
			try {
				this.errormsg = null
				// GET /users/:id/home — photos from followed users (or recent public posts)
				let response = await this.$axios.get("/users/" + localStorage.getItem('token') + "/home")

				if (response.data != null){
					this.photos = response.data
				}
				// Fallback to own posts if stream is empty
				if (!this.photos || this.photos.length === 0){
					try{
						const prof = await this.$axios.get("/users/"+localStorage.getItem('token'))
						this.photos = prof.data && prof.data.posts ? prof.data.posts : []
					}catch(_){/* ignore */}
				}
			} catch (e) {
				this.errormsg = e.toString()
			}
		}
	},

	async mounted() {
		await this.loadStream()
    // Listen for global refresh requests (e.g., after upload)
    this._onStreamRefresh = () => { this.loadStream() }
    window.addEventListener('stream:refresh', this._onStreamRefresh)
    // Prepend newly uploaded photo without refetch
    this._onNewPhoto = (e) => {
      if (e && e.detail){
        this.photos.unshift(e.detail)
      }
    }
    window.addEventListener('stream:new-photo', this._onNewPhoto)
  },
  computed: {
    currentUserId(){
      return localStorage.getItem('token')
    }
  },

  beforeUnmount(){
    if (this._onStreamRefresh){
      window.removeEventListener('stream:refresh', this._onStreamRefresh)
    }
    if (this._onNewPhoto){
      window.removeEventListener('stream:new-photo', this._onNewPhoto)
    }
	}

}
</script>

<template>
	<div class="container-fluid">
		<ErrorMsg v-if="errormsg" :msg="errormsg"></ErrorMsg>

		<div class="row">
			<Photo
				v-for="(photo,index) in photos"
				:key="index"
				:owner="photo.owner"
				:photo_id="photo.photo_id"
                :comments="photo.comments != null ? photo.comments : []"
                :likes="photo.likes != null ? photo.likes : []"
				:upload_date="photo.date"
                :isOwner="photo.owner === currentUserId"
			/>
		</div>

		<div v-if="photos.length === 0" class="row ">
			<h1 class="d-flex justify-content-center mt-5" style="color: white;">There's no content yet, follow somebody!</h1>
		</div>
	</div>
</template>

<style>
</style>
