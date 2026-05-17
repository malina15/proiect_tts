<script>
// Navbar.vue — sticky top navigation bar shown when the user is logged in.
// Emits (consumed by App.vue):
//   'logoutNavbar'       — user clicked logout; App should clear logged state
//   'requestUpdateView'  — user clicked Home or Profile; App navigates to the given route
//   'searchNavbar'       — user typed in the search box; App forwards value to SearchView
//
// Icons use Font Awesome (fa-*); the profile icon switches between regular and solid on hover.
export default {
  data(){
    return{
      textVar: "",              // v-model bound to the search input
      iconProfile: "fa-regular", // toggles to "fa-solid" on hover for the profile button icon
    }
  },
  methods:{
    // Removes the Bearer token from localStorage and tells App.vue to redirect to /login
    logout(){
      localStorage.removeItem('token')
      this.$emit('logoutNavbar', false)
    },
    // Navigates to the home feed
    goBackHome(){
      this.$emit('requestUpdateView', "/home")
    },
    // Sends the current search value to App.vue and clears the input
    searchFunc(){
      this.$emit('searchNavbar', this.textVar)
      this.textVar = ""
    },
    // Navigates to the authenticated user's own profile page
    myProfile(){
      this.$emit('requestUpdateView', "/users/" + localStorage.getItem('token'))
    },
    // Navigates to the chats list
    openChats(){ this.$router.replace('/chats') },
    // Hover effects for the profile icon (fa-regular ↔ fa-solid)
    profileIconInactive(){
      this.iconProfile = "fa-regular"
    },
    profileIconActive(){
      this.iconProfile = "fa-solid"
    },
  },
}
</script>

<template>
  <nav class="navbar navbar-expand-lg bg-light d-flex justify-content-between sticky-top mb-3 my-nav bg-transparent">
      <div class="col-4">
          <a class="navbar-brand ms-2 d-flex" @click="goBackHome">
              <img class="brand-img" src="/favicon.ico">
              <div>WASAphoto</div>
          </a>
      </div>

      <!-- -->
      <div class="col-4">
          <form class="form-inline my-2 my-lg-0 d-flex justify-content-center m-auto">
              <input class="form-control mr-sm-2 w-50" v-model="textVar" type="search" placeholder="Search users">
              <button class="btn btn-light ms-2" type="submit" @click.prevent="searchFunc" style="display: none;">Search</button>
          </form>
      </div>

      <div class="col-4 d-flex justify-content-end">
          <button @click="openChats" class="my-trnsp-btn me-2" type="button">
              <i class="fa-regular fa-message"></i>
          </button>
          <button @click="myProfile" class="my-trnsp-btn me-2" type="button">
              <!--Profile-->
              <i :class="'my-nav-icon-profile me-1 w-100 h-100 '+iconProfile+ ' fa-user'" @mouseover="profileIconActive" @mouseout="profileIconInactive"></i>
          </button>

          <button @click="logout" class="my-trnsp-btn me-2" type="button">
              <!--Logout-->
              <i class="my-nav-icon-quit me-1 w-100 h-100 fa-solid fa-right-from-bracket"></i>
          </button>
      </div>
  </nav>
</template>

<style>

.my-nav {
  background: transparent;
}
.my-nav, .my-nav * {
  color: #ffffff !important;
}
.my-nav .form-control {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(255,255,255,0.25);
  color: #111827 !important;
}
.my-nav .form-control::placeholder{
  color: rgba(17, 24, 39, 0.6) !important;
}
.my-nav:hover{
  cursor: pointer;
}

.navbar-btn {
    background-color: rgba(235, 79, 79, 0.795);
    color: grey;
    border-color: white;
}

.navbar-elements {
    color: rgb(231, 152, 47);

}
.brand-img{
  height: 30px;
  width: 30px;
}

.my-nav-icon-profile{
  color: #ffffff !important;
}
.my-nav-icon-quit{
  color: #ffffff !important;
}
.my-nav-icon-quit:hover{
  color: var(--color-red-danger);
  transform: scale(1.2);
}
</style>
