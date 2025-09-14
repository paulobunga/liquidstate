import { render } from 'solid-js/web';
import { createLiquidStore } from '../src/liquidstate';

interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  bio: string;
  avatar: string;
  preferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
    language: string;
  };
}

interface UserState {
  user: User | null;
  isEditing: boolean;
  isLoading: boolean;
  errors: Record<string, string>;
  
  // Actions
  loadUser: () => void;
  updateUser: (updates: Partial<User>) => void;
  updatePreferences: (preferences: Partial<User['preferences']>) => void;
  toggleEdit: () => void;
  saveChanges: () => void;
  cancelEdit: () => void;
  validateField: (field: string, value: any) => string;
  clearErrors: () => void;
}

const userStore = createLiquidStore<UserState>((set, get) => ({
  user: null,
  isEditing: false,
  isLoading: false,
  errors: {},
  
  loadUser: () => {
    set({ isLoading: true });
    // Simulate API call
    setTimeout(() => {
      const mockUser: User = {
        id: '1',
        name: 'John Doe',
        email: 'john.doe@example.com',
        age: 28,
        bio: 'Software developer passionate about creating amazing user experiences.',
        avatar: 'https://via.placeholder.com/150/4CAF50/white?text=JD',
        preferences: {
          theme: 'light',
          notifications: true,
          language: 'en'
        }
      };
      set({ user: mockUser, isLoading: false });
    }, 1000);
  },
  
  updateUser: (updates: Partial<User>) => {
    const state = get();
    if (state.user) {
      set({ user: { ...state.user, ...updates } });
    }
  },
  
  updatePreferences: (preferences: Partial<User['preferences']>) => {
    const state = get();
    if (state.user) {
      set({
        user: {
          ...state.user,
          preferences: { ...state.user.preferences, ...preferences }
        }
      });
    }
  },
  
  toggleEdit: () => {
    set({ isEditing: !get().isEditing });
  },
  
  saveChanges: () => {
    const state = get();
    const errors: Record<string, string> = {};
    
    if (state.user) {
      // Validate fields
      if (!state.user.name.trim()) errors.name = 'Name is required';
      if (!state.user.email.trim()) errors.email = 'Email is required';
      if (!state.user.email.includes('@')) errors.email = 'Invalid email format';
      if (state.user.age < 0 || state.user.age > 150) errors.age = 'Age must be between 0 and 150';
      
      if (Object.keys(errors).length === 0) {
        set({ isEditing: false, errors: {} });
        // Simulate saving to server
        console.log('Saving user:', state.user);
      } else {
        set({ errors });
      }
    }
  },
  
  cancelEdit: () => {
    set({ isEditing: false, errors: {} });
  },
  
  validateField: (field: string, value: any) => {
    switch (field) {
      case 'name':
        return !value.trim() ? 'Name is required' : '';
      case 'email':
        if (!value.trim()) return 'Email is required';
        if (!value.includes('@')) return 'Invalid email format';
        return '';
      case 'age':
        if (value < 0 || value > 150) return 'Age must be between 0 and 150';
        return '';
      default:
        return '';
    }
  },
  
  clearErrors: () => {
    set({ errors: {} });
  }
}));

const UserProfile = () => {
  const state = userStore;
  
  // Load user on component mount
  if (!state.user && !state.isLoading) {
    state.loadUser();
  }
  
  if (state.isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '400px',
        fontFamily: 'sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #4CAF50',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p>Loading user profile...</p>
        </div>
      </div>
    );
  }
  
  if (!state.user) {
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '2rem',
        fontFamily: 'sans-serif',
        color: '#666'
      }}>
        <p>Failed to load user profile</p>
        <button 
          onClick={state.loadUser}
          style={{
            background: '#4CAF50',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Retry
        </button>
      </div>
    );
  }
  
  return (
    <div style={{ 
      fontFamily: 'sans-serif', 
      maxWidth: '600px', 
      margin: '0 auto', 
      padding: '1rem',
      backgroundColor: '#fafafa',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      <h2 style={{ color: '#333', textAlign: 'center', marginBottom: '1rem' }}>
        👤 User Profile
      </h2>
      
      <div style={{ 
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        {/* Avatar */}
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <img
            src={state.user.avatar}
            alt="User Avatar"
            style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              objectFit: 'cover'
            }}
          />
        </div>
        
        {/* Profile Fields */}
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' }}>
            Name:
          </label>
          {state.isEditing ? (
            <input
              type="text"
              value={state.user.name}
              onInput={(e) => state.updateUser({ name: e.currentTarget.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: `1px solid ${state.errors.name ? '#ff4444' : '#ddd'}`,
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            />
          ) : (
            <p style={{ margin: 0, padding: '0.5rem', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
              {state.user.name}
            </p>
          )}
          {state.errors.name && (
            <p style={{ color: '#ff4444', fontSize: '0.8rem', margin: '0.25rem 0 0 0' }}>
              {state.errors.name}
            </p>
          )}
        </div>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' }}>
            Email:
          </label>
          {state.isEditing ? (
            <input
              type="email"
              value={state.user.email}
              onInput={(e) => state.updateUser({ email: e.currentTarget.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: `1px solid ${state.errors.email ? '#ff4444' : '#ddd'}`,
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            />
          ) : (
            <p style={{ margin: 0, padding: '0.5rem', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
              {state.user.email}
            </p>
          )}
          {state.errors.email && (
            <p style={{ color: '#ff4444', fontSize: '0.8rem', margin: '0.25rem 0 0 0' }}>
              {state.errors.email}
            </p>
          )}
        </div>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' }}>
            Age:
          </label>
          {state.isEditing ? (
            <input
              type="number"
              value={state.user.age}
              onInput={(e) => state.updateUser({ age: parseInt(e.currentTarget.value) || 0 })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: `1px solid ${state.errors.age ? '#ff4444' : '#ddd'}`,
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            />
          ) : (
            <p style={{ margin: 0, padding: '0.5rem', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
              {state.user.age} years old
            </p>
          )}
          {state.errors.age && (
            <p style={{ color: '#ff4444', fontSize: '0.8rem', margin: '0.25rem 0 0 0' }}>
              {state.errors.age}
            </p>
          )}
        </div>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' }}>
            Bio:
          </label>
          {state.isEditing ? (
            <textarea
              value={state.user.bio}
              onInput={(e) => state.updateUser({ bio: e.currentTarget.value })}
              rows={3}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                resize: 'vertical'
              }}
            />
          ) : (
            <p style={{ margin: 0, padding: '0.5rem', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
              {state.user.bio}
            </p>
          )}
        </div>
        
        {/* Preferences */}
        <div style={{ marginBottom: '1rem' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>Preferences:</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                Theme:
              </label>
              {state.isEditing ? (
                <select
                  value={state.user.preferences.theme}
                  onChange={(e) => state.updatePreferences({ theme: e.currentTarget.value as 'light' | 'dark' })}
                  style={{
                    padding: '0.25rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              ) : (
                <span style={{ padding: '0.25rem', backgroundColor: '#f5f5f5', borderRadius: '4px', fontSize: '0.9rem' }}>
                  {state.user.preferences.theme}
                </span>
              )}
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                Notifications:
              </label>
              {state.isEditing ? (
                <input
                  type="checkbox"
                  checked={state.user.preferences.notifications}
                  onChange={(e) => state.updatePreferences({ notifications: e.currentTarget.checked })}
                />
              ) : (
                <span style={{ padding: '0.25rem', backgroundColor: '#f5f5f5', borderRadius: '4px', fontSize: '0.9rem' }}>
                  {state.user.preferences.notifications ? 'Enabled' : 'Disabled'}
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
          {state.isEditing ? (
            <>
              <button
                onClick={state.saveChanges}
                style={{
                  background: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Save Changes
              </button>
              <button
                onClick={state.cancelEdit}
                style={{
                  background: '#666',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={state.toggleEdit}
              style={{
                background: '#2196F3',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

render(() => <UserProfile />, document.getElementById('root') as HTMLElement);
