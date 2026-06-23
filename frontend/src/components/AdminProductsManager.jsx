import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { FiEdit2, FiTrash2, FiPlus, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import './AdminProductsManager.css';

const AdminProductsManager = () => {
  const { userInfo } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // View states: 'list', 'add', 'edit'
  const [viewState, setViewState] = useState('list');
  
  // Form state
  const [currentProduct, setCurrentProduct] = useState({
    name: '',
    brand: '',
    category: '',
    subCategory: '',
    price: 0,
    originalPrice: 0,
    discountPercentage: 0,
    countInStock: 0,
    description: '',
    image: '',
    images: [],
    sizes: [],
    colors: [],
    fragrances: [],
    packSizes: [],
    specifications: [],
    hairCompatibility: [],
    skinCompatibility: []
  });

  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/products');
      setProducts(data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load products');
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    setCurrentProduct({
      name: '', brand: '', category: '', subCategory: '', price: 0, originalPrice: 0, discountPercentage: 0,
      countInStock: 0, description: '', image: '', images: [], sizes: [], colors: [], fragrances: [], packSizes: [], specifications: [],
      hairCompatibility: [], skinCompatibility: []
    });
    setViewState('add');
  };

  const handleEditClick = (product) => {
    setCurrentProduct(product);
    setViewState('edit');
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        toast.success('Product deleted');
        fetchProducts();
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  };

  const uploadMultipleImages = async (e) => {
    const files = e.target.files;
    if (files.length === 0) return;
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('images', files[i]);
    }
    setUploading(true);
    try {
      const { data } = await api.post('/upload/multiple', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      // Add new images to existing array
      const newImages = [...currentProduct.images, ...data];
      setCurrentProduct({
        ...currentProduct,
        images: newImages,
        image: newImages[0] // Set first image as main
      });
      toast.success('Images uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload images');
    }
    setUploading(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (viewState === 'add') {
        await api.post('/products', currentProduct);
        toast.success('Product added successfully');
      } else {
        await api.put(`/products/${currentProduct._id}`, currentProduct);
        toast.success('Product updated successfully');
      }
      setViewState('list');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to save product');
    }
  };

  // Dynamic Array Handlers
  const addArrayItem = (field, value) => {
    if (!value.trim()) return;
    setCurrentProduct({ ...currentProduct, [field]: [...currentProduct[field], value] });
  };
  const removeArrayItem = (field, index) => {
    const newArr = [...currentProduct[field]];
    newArr.splice(index, 1);
    setCurrentProduct({ ...currentProduct, [field]: newArr });
  };

  // Dynamic Specifications
  const addSpec = (name, value) => {
    if (!name.trim() || !value.trim()) return;
    setCurrentProduct({
      ...currentProduct,
      specifications: [...(currentProduct.specifications || []), { name, value }]
    });
  };
  const removeSpec = (index) => {
    const newSpecs = [...currentProduct.specifications];
    newSpecs.splice(index, 1);
    setCurrentProduct({ ...currentProduct, specifications: newSpecs });
  };

  if (loading) return <div>Loading products...</div>;

  return (
    <div className="admin-products-manager">
      {viewState === 'list' && (
        <>
          <div className="admin-products-header">
            <h2>Manage Products ({products.length})</h2>
            <button className="add-product-btn" onClick={handleAddClick}>
              <FiPlus /> Add New Product
            </button>
          </div>
          <table className="admin-products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <img src={p.image.startsWith('http') ? p.image : `http://localhost:5000${p.image}`} alt={p.name} className="admin-product-thumb" />
                  </td>
                  <td>{p.name}</td>
                  <td>{p.brand}</td>
                  <td>₹{p.price}</td>
                  <td>{p.countInStock}</td>
                  <td>
                    <button className="admin-action-btn edit" onClick={() => handleEditClick(p)}><FiEdit2 /></button>
                    <button className="admin-action-btn delete" onClick={() => handleDelete(p._id)}><FiTrash2 /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {(viewState === 'add' || viewState === 'edit') && (
        <form className="admin-product-form" onSubmit={handleSave}>
          <h2>{viewState === 'add' ? 'Add New Product' : 'Edit Product'}</h2>
          
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Product Name *</label>
              <input type="text" value={currentProduct.name} onChange={(e) => setCurrentProduct({...currentProduct, name: e.target.value})} required />
            </div>
            
            <div className="form-group">
              <label>Brand *</label>
              <input type="text" value={currentProduct.brand} onChange={(e) => setCurrentProduct({...currentProduct, brand: e.target.value})} required />
            </div>
            
            <div className="form-group">
              <label>Category *</label>
              <input type="text" value={currentProduct.category} onChange={(e) => setCurrentProduct({...currentProduct, category: e.target.value})} required />
            </div>

            <div className="form-group">
              <label>Price (₹) *</label>
              <input type="number" value={currentProduct.price} onChange={(e) => setCurrentProduct({...currentProduct, price: Number(e.target.value)})} required />
            </div>

            <div className="form-group">
              <label>Original Price (₹)</label>
              <input type="number" value={currentProduct.originalPrice || ''} onChange={(e) => setCurrentProduct({...currentProduct, originalPrice: Number(e.target.value)})} />
            </div>

            <div className="form-group">
              <label>Discount Percentage (%)</label>
              <input type="number" value={currentProduct.discountPercentage || ''} onChange={(e) => setCurrentProduct({...currentProduct, discountPercentage: Number(e.target.value)})} />
            </div>

            <div className="form-group">
              <label>Stock Quantity *</label>
              <input type="number" value={currentProduct.countInStock} onChange={(e) => setCurrentProduct({...currentProduct, countInStock: Number(e.target.value)})} required />
            </div>

            <div className="form-group full-width">
              <label>Description *</label>
              <textarea rows="4" value={currentProduct.description} onChange={(e) => setCurrentProduct({...currentProduct, description: e.target.value})} required></textarea>
            </div>

            <div className="form-group full-width">
              <label>Upload Images</label>
              <input type="file" multiple onChange={uploadMultipleImages} />
              {uploading && <span>Uploading...</span>}
              <div className="dynamic-list">
                {(currentProduct.images || []).map((img, i) => (
                  <div className="dynamic-item" key={i}>
                    <img src={img.startsWith('http') ? img : `http://localhost:5000${img}`} style={{width:'30px', height:'30px', objectFit:'cover'}} />
                    <button type="button" onClick={() => removeArrayItem('images', i)}><FiX /></button>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Sizes */}
            <div className="form-group">
              <label>Sizes</label>
              <div className="dynamic-input-row">
                <input type="text" id="add-size" placeholder="e.g. S, M, 100ml" />
                <button type="button" onClick={() => {
                  const el = document.getElementById('add-size');
                  addArrayItem('sizes', el.value);
                  el.value = '';
                }}>Add</button>
              </div>
              <div className="dynamic-list">
                {(currentProduct.sizes || []).map((sz, i) => (
                  <div className="dynamic-item" key={i}>{sz} <button type="button" onClick={() => removeArrayItem('sizes', i)}><FiX /></button></div>
                ))}
              </div>
            </div>

            {/* Dynamic Colors */}
            <div className="form-group">
              <label>Colors</label>
              <div className="dynamic-input-row">
                <input type="text" id="add-color" placeholder="e.g. Red, Blue" />
                <button type="button" onClick={() => {
                  const el = document.getElementById('add-color');
                  addArrayItem('colors', el.value);
                  el.value = '';
                }}>Add</button>
              </div>
              <div className="dynamic-list">
                {(currentProduct.colors || []).map((cl, i) => (
                  <div className="dynamic-item" key={i}>{cl} <button type="button" onClick={() => removeArrayItem('colors', i)}><FiX /></button></div>
                ))}
              </div>
            </div>

            {/* Hair Compatibility */}
            <div className="form-group">
              <label>Hair Compatibility</label>
              <div className="dynamic-input-row">
                <select id="add-hair-comp">
                  <option value="">Select Hair Type</option>
                  <option value="Dry Hair">Dry Hair</option>
                  <option value="Oily Hair">Oily Hair</option>
                  <option value="Normal Hair">Normal Hair</option>
                  <option value="Curly Hair">Curly Hair</option>
                  <option value="Frizzy Hair">Frizzy Hair</option>
                  <option value="Damaged Hair">Damaged Hair</option>
                  <option value="Hair Fall">Hair Fall</option>
                  <option value="Dandruff">Dandruff</option>
                </select>
                <button type="button" onClick={() => {
                  const el = document.getElementById('add-hair-comp');
                  if(el.value && !(currentProduct.hairCompatibility || []).includes(el.value)) {
                    addArrayItem('hairCompatibility', el.value);
                  }
                  el.value = '';
                }}>Add</button>
              </div>
              <div className="dynamic-list">
                {(currentProduct.hairCompatibility || []).map((hc, i) => (
                  <div className="dynamic-item" key={i}>{hc} <button type="button" onClick={() => removeArrayItem('hairCompatibility', i)}><FiX /></button></div>
                ))}
              </div>
            </div>

            {/* Skin Compatibility */}
            <div className="form-group">
              <label>Skin Compatibility</label>
              <div className="dynamic-input-row">
                <select id="add-skin-comp">
                  <option value="">Select Skin Type</option>
                  <option value="Dry Skin">Dry Skin</option>
                  <option value="Oily Skin">Oily Skin</option>
                  <option value="Normal Skin">Normal Skin</option>
                  <option value="Combination Skin">Combination Skin</option>
                  <option value="Sensitive Skin">Sensitive Skin</option>
                  <option value="Acne Prone Skin">Acne Prone Skin</option>
                  <option value="Mature Skin">Mature Skin</option>
                </select>
                <button type="button" onClick={() => {
                  const el = document.getElementById('add-skin-comp');
                  if(el.value && !(currentProduct.skinCompatibility || []).includes(el.value)) {
                    addArrayItem('skinCompatibility', el.value);
                  }
                  el.value = '';
                }}>Add</button>
              </div>
              <div className="dynamic-list">
                {(currentProduct.skinCompatibility || []).map((sc, i) => (
                  <div className="dynamic-item" key={i}>{sc} <button type="button" onClick={() => removeArrayItem('skinCompatibility', i)}><FiX /></button></div>
                ))}
              </div>
            </div>

            {/* Dynamic Specifications */}
            <div className="form-group full-width">
              <label>Specifications</label>
              <div className="dynamic-input-row">
                <input type="text" id="spec-name" placeholder="Name (e.g. Material)" />
                <input type="text" id="spec-value" placeholder="Value (e.g. Cotton)" />
                <button type="button" onClick={() => {
                  const n = document.getElementById('spec-name');
                  const v = document.getElementById('spec-value');
                  addSpec(n.value, v.value);
                  n.value = ''; v.value = '';
                }}>Add Spec</button>
              </div>
              <div className="dynamic-list" style={{flexDirection: 'column', alignItems: 'flex-start'}}>
                {(currentProduct.specifications || []).map((sp, i) => (
                  <div className="dynamic-item" key={i}>
                    <strong>{sp.name}:</strong> {sp.value}
                    <button type="button" onClick={() => removeSpec(i)}><FiX /></button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setViewState('list')}>Cancel</button>
            <button type="submit" className="save-btn">{viewState === 'add' ? 'Create Product' : 'Save Changes'}</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AdminProductsManager;
