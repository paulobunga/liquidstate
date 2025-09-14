import { render } from 'solid-js/web';
import { createLiquidStore } from '../src/liquidstate';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
  inStock: boolean;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  products: Product[];
  cart: CartItem[];
  filters: {
    category: string;
    minPrice: number;
    maxPrice: number;
    inStockOnly: boolean;
  };
  searchQuery: string;
  
  // Actions
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setFilter: (filter: keyof CartState['filters'], value: any) => void;
  setSearchQuery: (query: string) => void;
  getFilteredProducts: () => Product[];
  getCartTotal: () => number;
  getCartItemCount: () => number;
  getCartItem: (productId: string) => CartItem | undefined;
}

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    price: 199.99,
    image: 'https://via.placeholder.com/150/4CAF50/white?text=🎧',
    description: 'High-quality wireless headphones with noise cancellation',
    category: 'Electronics',
    inStock: true
  },
  {
    id: '2',
    name: 'Smart Watch',
    price: 299.99,
    image: 'https://via.placeholder.com/150/2196F3/white?text=⌚',
    description: 'Fitness tracking smartwatch with heart rate monitor',
    category: 'Electronics',
    inStock: true
  },
  {
    id: '3',
    name: 'Coffee Maker',
    price: 89.99,
    image: 'https://via.placeholder.com/150/FF9800/white?text=☕',
    description: 'Programmable coffee maker with timer',
    category: 'Appliances',
    inStock: true
  },
  {
    id: '4',
    name: 'Running Shoes',
    price: 129.99,
    image: 'https://via.placeholder.com/150/9C27B0/white?text=👟',
    description: 'Comfortable running shoes for all terrains',
    category: 'Sports',
    inStock: false
  },
  {
    id: '5',
    name: 'Laptop Stand',
    price: 49.99,
    image: 'https://via.placeholder.com/150/607D8B/white?text=💻',
    description: 'Adjustable laptop stand for better ergonomics',
    category: 'Office',
    inStock: true
  },
  {
    id: '6',
    name: 'Yoga Mat',
    price: 39.99,
    image: 'https://via.placeholder.com/150/4CAF50/white?text=🧘',
    description: 'Non-slip yoga mat for home workouts',
    category: 'Sports',
    inStock: true
  }
];

const cartStore = createLiquidStore<CartState>((set, get) => ({
  products: mockProducts,
  cart: [],
  filters: {
    category: 'all',
    minPrice: 0,
    maxPrice: 1000,
    inStockOnly: false
  },
  searchQuery: '',
  
  addToCart: (product: Product) => {
    const state = get();
    const existingItem = state.cart.find(item => item.product.id === product.id);
    
    if (existingItem) {
      set({
        cart: state.cart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      });
    } else {
      set({
        cart: [...state.cart, { product, quantity: 1 }]
      });
    }
  },
  
  removeFromCart: (productId: string) => {
    const state = get();
    set({
      cart: state.cart.filter(item => item.product.id !== productId)
    });
  },
  
  updateQuantity: (productId: string, quantity: number) => {
    const state = get();
    if (quantity <= 0) {
      state.removeFromCart(productId);
    } else {
      set({
        cart: state.cart.map(item =>
          item.product.id === productId
            ? { ...item, quantity }
            : item
        )
      });
    }
  },
  
  clearCart: () => {
    set({ cart: [] });
  },
  
  setFilter: (filter: keyof CartState['filters'], value: any) => {
    const state = get();
    set({
      filters: { ...state.filters, [filter]: value }
    });
  },
  
  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },
  
  getFilteredProducts: () => {
    const state = get();
    let filtered = state.products;
    
    // Search filter
    if (state.searchQuery) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(state.searchQuery.toLowerCase())
      );
    }
    
    // Category filter
    if (state.filters.category !== 'all') {
      filtered = filtered.filter(product => product.category === state.filters.category);
    }
    
    // Price filter
    filtered = filtered.filter(product =>
      product.price >= state.filters.minPrice && product.price <= state.filters.maxPrice
    );
    
    // Stock filter
    if (state.filters.inStockOnly) {
      filtered = filtered.filter(product => product.inStock);
    }
    
    return filtered;
  },
  
  getCartTotal: () => {
    const state = get();
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  },
  
  getCartItemCount: () => {
    const state = get();
    return state.cart.reduce((count, item) => count + item.quantity, 0);
  },
  
  getCartItem: (productId: string) => {
    const state = get();
    return state.cart.find(item => item.product.id === productId);
  }
}));

const ProductCard = (props: { product: Product }) => {
  const { product } = props;
  const cartItem = cartStore.getCartItem(product.id);
  
  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '1rem',
      backgroundColor: 'white',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      opacity: product.inStock ? 1 : 0.6
    }}>
      <img
        src={product.image}
        alt={product.name}
        style={{
          width: '100%',
          height: '150px',
          objectFit: 'cover',
          borderRadius: '4px',
          marginBottom: '0.5rem'
        }}
      />
      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>{product.name}</h3>
      <p style={{ 
        margin: '0 0 0.5rem 0', 
        fontSize: '0.9rem', 
        color: '#666',
        height: '40px',
        overflow: 'hidden'
      }}>
        {product.description}
      </p>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '0.5rem'
      }}>
        <span style={{ 
          fontSize: '1.2rem', 
          fontWeight: 'bold', 
          color: '#4CAF50' 
        }}>
          ${product.price}
        </span>
        <span style={{ 
          fontSize: '0.8rem', 
          color: product.inStock ? '#4CAF50' : '#ff4444',
          fontWeight: 'bold'
        }}>
          {product.inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      </div>
      
      {cartItem ? (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            onClick={() => cartStore.updateQuantity(product.id, cartItem.quantity - 1)}
            style={{
              background: '#ff4444',
              color: 'white',
              border: 'none',
              padding: '0.25rem 0.5rem',
              borderRadius: '3px',
              cursor: 'pointer'
            }}
          >
            -
          </button>
          <span style={{ minWidth: '2rem', textAlign: 'center' }}>
            {cartItem.quantity}
          </span>
          <button
            onClick={() => cartStore.updateQuantity(product.id, cartItem.quantity + 1)}
            disabled={!product.inStock}
            style={{
              background: product.inStock ? '#4CAF50' : '#ccc',
              color: 'white',
              border: 'none',
              padding: '0.25rem 0.5rem',
              borderRadius: '3px',
              cursor: product.inStock ? 'pointer' : 'not-allowed'
            }}
          >
            +
          </button>
        </div>
      ) : (
        <button
          onClick={() => cartStore.addToCart(product)}
          disabled={!product.inStock}
          style={{
            width: '100%',
            background: product.inStock ? '#2196F3' : '#ccc',
            color: 'white',
            border: 'none',
            padding: '0.5rem',
            borderRadius: '4px',
            cursor: product.inStock ? 'pointer' : 'not-allowed'
          }}
        >
          {product.inStock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      )}
    </div>
  );
};

const CartItem = (props: { item: CartItem }) => {
  const { item } = props;
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      padding: '0.5rem',
      borderBottom: '1px solid #eee'
    }}>
      <img
        src={item.product.image}
        alt={item.product.name}
        style={{
          width: '50px',
          height: '50px',
          objectFit: 'cover',
          borderRadius: '4px',
          marginRight: '0.5rem'
        }}
      />
      <div style={{ flex: 1 }}>
        <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.9rem' }}>
          {item.product.name}
        </h4>
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#666' }}>
          ${item.product.price} each
        </p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button
          onClick={() => cartStore.updateQuantity(item.product.id, item.quantity - 1)}
          style={{
            background: '#ff4444',
            color: 'white',
            border: 'none',
            padding: '0.25rem 0.5rem',
            borderRadius: '3px',
            cursor: 'pointer'
          }}
        >
          -
        </button>
        <span style={{ minWidth: '2rem', textAlign: 'center' }}>
          {item.quantity}
        </span>
        <button
          onClick={() => cartStore.updateQuantity(item.product.id, item.quantity + 1)}
          style={{
            background: '#4CAF50',
            color: 'white',
            border: 'none',
            padding: '0.25rem 0.5rem',
            borderRadius: '3px',
            cursor: 'pointer'
          }}
        >
          +
        </button>
        <button
          onClick={() => cartStore.removeFromCart(item.product.id)}
          style={{
            background: '#ff4444',
            color: 'white',
            border: 'none',
            padding: '0.25rem 0.5rem',
            borderRadius: '3px',
            cursor: 'pointer',
            marginLeft: '0.5rem'
          }}
        >
          Remove
        </button>
      </div>
    </div>
  );
};

const ShoppingCart = () => {
  const filteredProducts = cartStore.getFilteredProducts();
  const cartTotal = cartStore.getCartTotal();
  const cartItemCount = cartStore.getCartItemCount();
  const categories = ['all', ...new Set(cartStore.products.map(p => p.category))];
  
  return (
    <div style={{ 
      fontFamily: 'sans-serif', 
      maxWidth: '1200px', 
      margin: '0 auto', 
      padding: '1rem',
      backgroundColor: '#fafafa',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#333', textAlign: 'center', marginBottom: '2rem' }}>
        🛒 Shopping Cart Demo
      </h1>
      
      <div style={{ display: 'flex', gap: '1rem' }}>
        {/* Products Section */}
        <div style={{ flex: 2 }}>
          {/* Filters */}
          <div style={{
            backgroundColor: 'white',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ margin: '0 0 1rem 0' }}>Filters</h3>
            
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                  Search:
                </label>
                <input
                  type="text"
                  value={cartStore.searchQuery}
                  onInput={(e) => cartStore.setSearchQuery(e.currentTarget.value)}
                  placeholder="Search products..."
                  style={{
                    padding: '0.5rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '0.9rem'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                  Category:
                </label>
                <select
                  value={cartStore.filters.category}
                  onChange={(e) => cartStore.setFilter('category', e.currentTarget.value)}
                  style={{
                    padding: '0.5rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '0.9rem'
                  }}
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={cartStore.filters.inStockOnly}
                    onChange={(e) => cartStore.setFilter('inStockOnly', e.currentTarget.checked)}
                    style={{ marginRight: '0.25rem' }}
                  />
                  In Stock Only
                </label>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                  Min Price: ${cartStore.filters.minPrice}
                </label>
                <input
                  type="range"
                  min="0"
                  max="500"
                  value={cartStore.filters.minPrice}
                  onInput={(e) => cartStore.setFilter('minPrice', parseInt(e.currentTarget.value))}
                  style={{ width: '100px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                  Max Price: ${cartStore.filters.maxPrice}
                </label>
                <input
                  type="range"
                  min="0"
                  max="500"
                  value={cartStore.filters.maxPrice}
                  onInput={(e) => cartStore.setFilter('maxPrice', parseInt(e.currentTarget.value))}
                  style={{ width: '100px' }}
                />
              </div>
            </div>
          </div>
          
          {/* Products Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '1rem'
          }}>
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          
          {filteredProducts.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '2rem',
              backgroundColor: 'white',
              borderRadius: '8px',
              color: '#666'
            }}>
              <p>No products match your filters.</p>
            </div>
          )}
        </div>
        
        {/* Cart Section */}
        <div style={{ flex: 1 }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '1rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            position: 'sticky',
            top: '1rem'
          }}>
            <h3 style={{ margin: '0 0 1rem 0' }}>
              Cart ({cartItemCount} items)
            </h3>
            
            {cartStore.cart.length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
                Your cart is empty
              </p>
            ) : (
              <>
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {cartStore.cart.map(item => (
                    <CartItem key={item.product.id} item={item} />
                  ))}
                </div>
                
                <div style={{
                  borderTop: '1px solid #eee',
                  paddingTop: '1rem',
                  marginTop: '1rem'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem'
                  }}>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                      Total:
                    </span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#4CAF50' }}>
                      ${cartTotal.toFixed(2)}
                    </span>
                  </div>
                  
                  <button
                    onClick={cartStore.clearCart}
                    style={{
                      width: '100%',
                      background: '#ff4444',
                      color: 'white',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      marginBottom: '0.5rem'
                    }}
                  >
                    Clear Cart
                  </button>
                  
                  <button
                    style={{
                      width: '100%',
                      background: '#4CAF50',
                      color: 'white',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Checkout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

render(() => <ShoppingCart />, document.getElementById('root') as HTMLElement);
