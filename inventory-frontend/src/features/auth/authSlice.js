
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../api/axios'

// 1. LOGIN
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post('/login', credentials)
      return response.data.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.response?.data?.errors?.email?.[0] ||
        'Unable to login. Please try again.'
      )
    }
  }
)

// 2. REGISTER
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post('/register', userData)
      return response.data.data
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          'Registration failed. Please try again.',
        errors: error.response?.data?.errors || {},
      })
    }
  }
)

// 3. FETCH CURRENT USER
export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/me')
      return response.data.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Session expired'
      )
    }
  }
)

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await api.post('/logout')
      return true
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Logout request failed'
      )
    }
  }
)


// 4. INITIAL STATE
const initialState = {
  user: null,
  token: sessionStorage.getItem('access_token') || null,
  isAuthenticated: false,
  authChecked: false,
  loading: false,
  error: null,
}

// 5. AUTH SLICE
const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    // LOGOUT
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.authChecked = true
      state.loading = false
      state.error = null

      sessionStorage.removeItem('access_token')
    },

    // MARK AUTHENTICATION CHECK AS COMPLETE
    setAuthChecked: (state) => {
      state.authChecked = true
    },

    // CLEAR AUTHENTICATION ERROR
    clearAuthError: (state) => {
      state.error = null
    },
  },

  extraReducers: (builder) => {
    builder

      // LOGIN
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = {
          id: action.payload.id,
          name: action.payload.name,
          email: action.payload.email,
          roles: action.payload.roles,
          permissions: action.payload.permissions || [],
        }

        state.token = action.payload.token
        state.isAuthenticated = true
        state.authChecked = true

        sessionStorage.setItem(
          'access_token',
          action.payload.token
        )
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Login failed'
      })

      // REGISTER
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
      })

      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false
        state.error = null

        // Registration does not authenticate the user.
      })

      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      
      // FETCH CURRENT USER
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true
      })

      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload
        state.token =
          sessionStorage.getItem('access_token')
        state.isAuthenticated = true
        state.authChecked = true
      })

      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false
        state.user = null
        state.token = null
        state.isAuthenticated = false
        state.authChecked = true

        sessionStorage.removeItem('access_token')
      })
      
.addCase(logoutUser.pending, (state) => {
  state.loading = true
})

.addCase(logoutUser.fulfilled, (state) => {
  state.loading = false
  state.user = null
  state.token = null
  state.isAuthenticated = false
  state.authChecked = true
  state.error = null

  sessionStorage.removeItem('access_token')
})

.addCase(logoutUser.rejected, (state) => {
  // Clear local authentication even if the API request fails.
  state.loading = false
  state.user = null
  state.token = null
  state.isAuthenticated = false
  state.authChecked = true
  state.error = null

  sessionStorage.removeItem('access_token')
})

  },
})

// 6. EXPORT REDUX ACTIONS
export const {
  logout,
  clearAuthError,
  setAuthChecked,
} = authSlice.actions

export default authSlice.reducer
