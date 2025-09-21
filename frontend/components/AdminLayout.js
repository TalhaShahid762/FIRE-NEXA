import React, { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import CreateProductForm from './CreateProductForm'; // Assuming this component is in the same directory

// --- Mock Data and Components --- //
const mockProducts = [
  { id: '1', title: 'Smartwatch', price: 299.99, inventory: 50 },
  { id: '2', title: 'Wireless Headphones', price: 149.50, inventory: 120 },
];

// --- Main Admin Layout Component --- //
const AdminLayout = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentView, setCurrentView] = useState('products'); // 'products', 'create_product'
  const auth = getAuth();

  useEffect(() => {
    // Listen for Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe(); // Cleanup on unmount
  }, [auth]);

  const handleLogin = async (email, password) => {
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) { 
      setError(err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentView('products'); // Reset view on logout
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><p>Loading...</p></div>;
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} error={error} />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNavbar userEmail={user.email} onLogout={handleLogout} setView={setCurrentView} />
      <main className="p-8">
        {currentView === 'products' && <ProductListPage setView={setCurrentView} />}
        {currentView === 'create_product' && <CreateProductForm />}
      </main>
    </div>
  );
};

// --- Child Components --- //

const LoginPage = ({ onLogin, error }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, you would use Firebase's `signInWithEmailAndPassword`
    // For this example, we'll just simulate it.
    console.log('Attempting login with:', email);
    onLogin(email, password);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-6 text-center text-2xl font-bold">Admin Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded border px-3 py-2" required />
          </div>
          <div className="mb-6">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded border px-3 py-2" required />
          </div>
          {error && <p className="mb-4 text-center text-sm text-red-500">{error}</p>}
          <button type="submit" className="w-full rounded bg-indigo-600 py-2 font-bold text-white hover:bg-indigo-700">
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
};

const AdminNavbar = ({ userEmail, onLogout, setView }) => (
  <nav className="bg-white shadow-md">
    <div className="container mx-auto flex items-center justify-between p-4">
      <span className="text-xl font-bold">FireNexa Admin</span>
      <div>
        <button onClick={() => setView('products')} className="mr-4 font-semibold text-gray-600 hover:text-indigo-600">Products</button>
        <span className="mr-4 text-sm text-gray-500">{userEmail}</span>
        <button onClick={onLogout} className="font-semibold text-red-600 hover:text-red-800">Logout</button>
      </div>
    </div>
  </nav>
);

const ProductListPage = ({ setView }) => {
  const [products, setProducts] = useState(mockProducts);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const auth = getAuth();

  // useEffect(() => {
  //   const fetchProducts = async () => {
  //     try {
  //       const token = await auth.currentUser.getIdToken();
  //       const response = await fetch('/api/products', { // Replace with your actual product list endpoint
  //         headers: { 'Authorization': `Bearer ${token}` }
  //       });
  //       if (!response.ok) throw new Error('Failed to fetch');
  //       const data = await response.json();
  //       setProducts(data);
  //     } catch (err) {
  //       console.error("Error fetching products:", err);
  //     }
  //   };
  //   if(auth.currentUser) fetchProducts();
  // }, [auth]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        {/* The button to open the create product view */}
        <button onClick={() => setView('create_product')} className="rounded bg-green-600 px-4 py-2 font-bold text-white hover:bg-green-700">
          + Create Product
        </button>
      </div>
      <div className="overflow-x-auto rounded bg-white shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Inventory</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {products.map(p => (
              <tr key={p.id}>
                <td className="whitespace-nowrap px-6 py-4">{p.title}</td>
                <td className="whitespace-nowrap px-6 py-4">${p.price.toFixed(2)}</td>
                <td className="whitespace-nowrap px-6 py-4">{p.inventory}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminLayout;
