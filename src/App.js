import { useEffect, useState } from "react";
import './App.css';
import Pagination from "./components/Paginated";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");

  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    getProducts();
  }, []);

  const getProducts = async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await fetch("http://localhost:3001/products");

      if (!response.ok) {
        throw new Error("Unable to fetch products");
      }

      const data = await response.json();

      setProducts(data);
    } catch (error) {
      console.error(error);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const addProduct = async () => {
     
    if (!name || !price || !category || !description || !quantity) {
      alert("Please fill all fields");
      return;
    }
    try {
      const response = await fetch("http://localhost:3001/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          price,
          category,
          description,
          quantity,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add product");
      }

      const newProduct = await response.json();

      setProducts((prev) => [...prev, newProduct]);

      setName("");
      setPrice("");
      setCategory("");
      setDescription("");
      setQuantity("");

    } catch (error) {
      console.error(error);
    }
  };

  const deleteProduct = async (id) => {
    console.log(id);
    const confirmDelete =
      window.confirm(
        "Are you sure to delete this product?"
      );

    if (!confirmDelete) return;
    try {
      const response = await fetch(
        `http://localhost:3001/products/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete product");
      }
      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );

    } catch (error) {
      console.error(error);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  const updateProduct = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/products/${editingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            price,
            category,
            description,
            quantity,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update product");
      }

      const updatedProduct = await response.json();

      setProducts((prev) =>
        prev.map((product) =>
          product._id === editingId ? updatedProduct : product
        )
      );

      setEditingId(null);
      setName("");
      setPrice("");
      setCategory("");
      setDescription("");
      setQuantity("");
    } catch (error) {
      console.error(error);
    }
  };

  const handleEdit = (product) => {
    
    setEditingId(product._id);

    setName(product.name);
    setPrice(product.price);
    setCategory(product.category);
    setDescription(product.description);
    setQuantity(product.quantity);
  };

  const limit = 5;
  const start = (page - 1) * limit;

  const paginatedProducts =
  filteredProducts.slice(start, start + limit);

  const totalPages =
  Math.ceil(filteredProducts.length / limit);

  return (
    <div className="App">
      <h1>Product Dashboard</h1>

      <input
        type="text"
        placeholder="Product Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="number"
        placeholder="Price"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />

      <input
        type="text"
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />

      <input
        type="text"
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <input
        type="number"
        placeholder="Quantity"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
      />

      <button
        onClick={editingId ? updateProduct : addProduct}
      >
        {editingId ? "Update Product" : "Add Product"}
      </button>

      <input
        type="text"
        placeholder="Search Product"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <h3 className="loading">Loading...</h3>}

      {error && <h3 className="error">Unable to fetch products</h3>}

     {paginatedProducts.map((product) => (
        <div className="product-card" key={product._id}>
          <h3>{product.name}</h3>
          <p>Price: {product.price}</p>
          <p>Category: {product.category}</p>
          <p>Description: {product.description}</p>
          <p>Quantity: {product.quantity}</p>

          <div className="actions">
            <button onClick={() => handleEdit(product)}>
              Edit
            </button>

            <button onClick={() => deleteProduct(product._id)}>
              Delete
            </button>

            <p>Quantity: {product.quantity}</p>
            {product.quantity === 0 && (
              <p className="stock">Out Of Stock</p>
            )}
          </div>
        </div>
      ))}
      <Pagination
        page={page}
        totalPages={totalPages}
        setPage={setPage}
      />
    </div>

  );
}

export default App;
