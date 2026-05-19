import { useEffect, useState } from 'react'
import './App.css'

function App() {
  // Autentikasi & Navigasi Peran
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState('pelanggan'); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // State Pelanggan
  const [katalog, setKatalog] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null); // Detail Screen
  const [cart, setCart] = useState([]); // Keranjang Belanja

  // State Owner (CRUD)
  const [productsOwner, setProductsOwner] = useState([]);
  const [formProduk, setFormProduk] = useState({ id: null, nama_produk: '', deskripsi: '', harga: '', stok: '', diskon: 0 });
  const [isEditing, setIsEditing] = useState(false);

  // Ambil Data Sesuai Kondisi
  const refreshData = () => {
    fetch('http://localhost:5000/pelanggan/katalog')
      .then(res => res.json())
      .then(data => setKatalog(data));

    fetch('http://localhost:5000/owner/products')
      .then(res => res.json())
      .then(data => setProductsOwner(data));
  };

  useEffect(() => {
    if (isLoggedIn) refreshData();
  }, [isLoggedIn]);

  // Logika Autentikasi
  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'user' && password === '123456') setIsLoggedIn(true);
  };

  // Logika Keranjang & Checkout Pelanggan
  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, jumlah: item.jumlah + 1 } : item));
    } else {
      setCart([...cart, { ...product, jumlah: 1 }]);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return alert("Keranjang masih kosong!");
    
    const total_harga = cart.reduce((sum, item) => sum + (item.harga * item.jumlah), 0);
    
    fetch('http://localhost:5000/pelanggan/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: 2, total_harga, metode_pembayaran: 'Transfer Bank', items: cart })
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      setCart([]);
      refreshData();
    });
  };

  // Logika CRUD Owner
  const handleSimpanProduk = (e) => {
    e.preventDefault();
    const url = isEditing 
      ? `http://localhost:5000/owner/products/${formProduk.id}` 
      : 'http://localhost:5000/owner/products';
    
    fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formProduk)
    })
    .then(res => res.json())
    .then(() => {
      alert(isEditing ? "Produk diperbarui!" : "Produk ditambahkan!");
      setFormProduk({ id: null, nama_produk: '', deskripsi: '', harga: '', stok: '', diskon: 0 });
      setIsEditing(false);
      refreshData();
    });
  };

  const handleEditClick = (p) => {
    setFormProduk(p);
    setIsEditing(true);
  };

  const handleHapusProduk = (id) => {
    if (window.confirm("Yakin ingin menghapus produk ini?")) {
      fetch(`http://localhost:5000/owner/products/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          alert("Produk berhasil dihapus!");
          refreshData();
        });
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <div className="login-card">
          <h2>🎂 ChocoBakery</h2>
          <p>Sistem Informasi Manajemen Bisnis</p>
          <form onSubmit={handleLogin}>
            <div className="form-group"><label>Username</label><input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required /></div>
            <div className="form-group"><label>Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            <div className="form-group">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="pelanggan">Pelanggan</option>
                <option value="owner">Owner (CRUD Panel)</option>
              </select>
            </div>
            <button type="submit" className="btn-primary">Masuk</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav className="navbar">
        <h3 style={{ color: '#6f4e37', margin: 0 }}>🎂 ChocoBakery Panel</h3>
        <button onClick={() => setIsLoggedIn(false)} style={{ background: '#e63946', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>Keluar</button>
      </nav>

      {role === 'pelanggan' ? (
        <div style={{ padding: '20px 40px', display: 'flex', gap: '30px' }}>
          {/* Katalog & Detail */}
          <div style={{ flex: 3 }}>
            <h2>🥐 Katalog Menu Premium</h2>
            <div className="product-grid">
              {katalog.map(p => (
                <div key={p.id} className="product-card" style={{ padding: '15px', cursor: 'pointer' }} onClick={() => setSelectedProduct(p)}>
                  <h4>{p.nama_produk}</h4>
                  <p className="product-price">Rp {p.harga.toLocaleString()}</p>
                  <p style={{ fontSize: '12px', color: '#777' }}>Klik untuk detail</p>
                  <button onClick={(e) => { e.stopPropagation(); addToCart(p); }} className="btn-primary" style={{ padding: '6px', fontSize: '13px', marginTop: '10px' }}>+ Keranjang</button>
                </div>
              ))}
            </div>

            {/* Modal Detail Screen */}
            {selectedProduct && (
              <div style={{ background: 'rgba(0,0,0,0.5)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ background: 'white', padding: '30px', borderRadius: '12px', maxWidth: '400px', width: '100%' }}>
                  <h3>🔍 Detail: {selectedProduct.nama_produk}</h3>
                  <p><strong>Deskripsi:</strong> {selectedProduct.deskripsi}</p>
                  <p><strong>Harga:</strong> Rp {selectedProduct.harga.toLocaleString()}</p>
                  <p><strong>Sisa Stok:</strong> {selectedProduct.stok} pcs</p>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }} className="btn-primary">Beli Produk</button>
                    <button onClick={() => setSelectedProduct(null)} style={{ padding: '10px', width: '100%', borderRadius: '8px' }}>Tutup</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sisi Ringkasan Checkout */}
          <div style={{ flex: 1, background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', height: 'fit-content' }}>
            <h3>🛒 Keranjang</h3>
            {cart.length === 0 ? <p style={{ color: '#aaa' }}>Belum ada item.</p> : (
              <div>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '10px' }}>
                    <span>{item.nama_produk} (x{item.jumlah})</span>
                    <span>Rp {(item.harga * item.jumlah).toLocaleString()}</span>
                  </div>
                ))}
                <hr />
                <h4 style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total:</span>
                  <span>Rp {cart.reduce((sum, item) => sum + (item.harga * item.jumlah), 0).toLocaleString()}</span>
                </h4>
                <button onClick={handleCheckout} className="btn-primary" style={{ marginTop: '10px' }}>Proses Checkout</button>
              </div>
            )}
          </div>
        </div>
      ) : (
        
        // VIEW OWNER: DATA MANAGEMENT (CRUD PANEL)

        <div style={{ padding: '40px', display: 'flex', gap: '40px' }}>
          {/* Form Create & Update */}
          <div style={{ flex: 1, background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <h3>{isEditing ? "✏️ Edit Produk" : "➕ Tambah Produk Varian"}</h3>
            <form onSubmit={handleSimpanProduk}>
              <div className="form-group"><label>Nama Roti</label><input type="text" value={formProduk.nama_produk} onChange={(e) => setFormProduk({ ...formProduk, nama_produk: e.target.value })} required /></div>
              <div className="form-group"><label>Deskripsi</label><input type="text" value={formProduk.deskripsi} onChange={(e) => setFormProduk({ ...formProduk, deskripsi: e.target.value })} required /></div>
              <div className="form-group"><label>Harga (Rp)</label><input type="number" value={formProduk.harga} onChange={(e) => setFormProduk({ ...formProduk, harga: e.target.value })} required /></div>
              <div className="form-group"><label>Jumlah Stok</label><input type="number" value={formProduk.stok} onChange={(e) => setFormProduk({ ...formProduk, stok: e.target.value })} required /></div>
              <button type="submit" className="btn-primary">{isEditing ? "Simpan Perubahan" : "Masukkan ke Toko"}</button>
              {isEditing && <button type="button" onClick={() => { setIsEditing(false); setFormProduk({ id: null, nama_produk: '', deskripsi: '', harga: '', stok: '', diskon: 0 }); }} style={{ marginTop: '10px', width: '100%', padding: '10px' }}>Batal</button>}
            </form>
          </div>

          {/* Tabel Operasi (Read & Delete) */}
          <div style={{ flex: 2 }}>
            <h3>📊 Database Inventaris & Aksi</h3>
            <table className="custom-table">
              <thead>
                <tr><th>Nama Produk</th><th>Harga</th><th>Stok</th><th>Aksi Kontrol</th></tr>
              </thead>
              <tbody>
                {productsOwner.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.nama_produk}</strong></td>
                    <td>Rp {p.harga.toLocaleString()}</td>
                    <td>{p.stok} pcs</td>
                    <td>
                      <button onClick={() => handleEditClick(p)} style={{ marginRight: '8px', padding: '4px 8px', background: '#d4a373', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => handleHapusProduk(p.id)} style={{ padding: '4px 8px', background: '#e63946', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default App;