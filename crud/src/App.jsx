import React, {useEffect, useState} from 'react'
import 'remixicon/fonts/remixicon.css'
import 'animate.css'
import moment from 'moment'
import { ToastContainer, toast } from 'react-toastify';
import axios from 'axios'
axios.defaults.baseURL = "http://localhost:8080"

const App = () => {
  const [products, setProducts] = useState([])
  const [update, setUpdate] = useState(0)
  const [editId, setEditId] = useState(null)

  const [open, setOpen] = useState(false)
  const productFormModel = {
    title: "",
    price: "",
    discount: ""
  }
  const [productForm, setProductForm] = useState(productFormModel)

  useEffect(()=>{
    fetchProducts()
  }, [update])


  const fetchProducts = async ()=>{
    try {
      const {data} = await axios.get("/product")
      setProducts(data)
    }
    catch(err)
    {
      console.log(err)
    }
  }

  const handleProductForm = (e)=>{
    const input = e.target
    const name = input.name
    const value = input.value
    setProductForm({
      ...productForm,
      [name]: value
    })
  }

  const createProduct = async (e)=>{
    try {
      e.preventDefault()
      await axios.post("/product", productForm)
      setUpdate(update+1)
      setProductForm(productFormModel)
      setOpen(false)
      toast.success("Product created successfully !", {
        position: "top-center"
      })
    }
    catch(err)
    {
      toast.error(err.response ? err.response.data.message : err.message, {
        position: "top-center"
      })
    }
  }

  const deleteProduct = async (id)=>{
    try {
      await axios.delete(`/product/${id}`)
      setUpdate(update+1)
      toast.success("Product delete successfully !", {
        position: "top-center"
      })
    }
    catch(err)
    {
      toast.error(err.response ? err.response.data.message : err.message, {
        position: "top-center"
      })
    }
  }
  
  const getAmount = (item)=>{
    const discount = (item.price*item.discount)/100
    return item.price-discount
  }

  const editProduct = (item)=>{
    setEditId(item._id)
    setOpen(true)
    setProductForm({
      title: item.title,
      price: item.price,
      discount: item.discount
    })
  }

  const saveProduct = async (e)=>{
    try {
      e.preventDefault()
      await axios.put(`/product/${editId}`, productForm)
      setUpdate(update+1)
      setProductForm(productFormModel)
      setOpen(false)
      setEditId(null)
      toast.success("Product saved successfully !", {
        position: "top-center"
      })
    }
    catch(err)
    {
      toast.error(err.response ? err.response.data.message : err.message, {
        position: "top-center"
      })
    }
  }

  return (
    <div className='bg-gray-200 h-screen flex items-end overflow-hidden'>
      <div className='overflow-auto space-y-8 p-8 bg-white w-8/12 mx-auto h-[80%] rounded-t-4xl border-t border-t-32 border-t-rose-600 shadow-xl animate__animated animate__slideInUp'>
        <h1 className='text-4xl font-bold text-center border-b border-b-gray-200 pb-8'>Product Crud</h1>
        <div className='flex justify-end'>
          <button className='bg-violet-600 text-white px-6 py-2 rounded hover:bg-rose-600' onClick={()=>setOpen(true)}>
            <i className='ri-add-line mr-2'></i>
            New Product
          </button>
        </div>
        <table className='w-full'>
          <tr className='bg-rose-600 text-left text-white'>
            <th className='py-3 pl-4'>Product</th>
            <th>Price</th>
            <th>Discount</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
          {
            products.map((item, index)=>(
              <tr className='border-b border-b-gray-200 text-zinc-500' key={index}>
                <td className='py-3 pl-4 capitalize'>{item.title}</td>
                <td>₹{item.price}</td>
                <td>{item.discount}%</td>
                <td>₹{getAmount(item)}</td>
                <td>{moment(item.createdAt).format('MMM DD YYYY, hh:mm A')}</td>
                <td>
                  <div className='space-x-3'>
                    <button onClick={()=>editProduct(item)} className='bg-green-100 text-green-600 w-8 h-8 rounded hover:bg-green-400 hover:text-white'>
                      <i className='ri-edit-line'></i>
                    </button>

                    <button onClick={()=>deleteProduct(item._id)} className='bg-rose-100 text-rose-600 w-8 h-8 rounded hover:bg-rose-400 hover:text-white'>
                      <i className='ri-delete-bin-2-line'></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))
          }
        </table>
        {
          open &&
          <div className='space-y-4 animate__animated animate__zoomIn animate__faster w-1/2 p-5 rounded-xl fixed top-1/2 left-1/2 bg-white border border-gray-200 transform -translate-x-1/2 -translate-y-1/2 shadow-xl'>
            <h1 className='text-lg font-semibold'>
              {
                editId ?
                "Edit Product"
                :
                "Add new product"
              }
            </h1>
            <form className='flex flex-col gap-5' onSubmit={editId ? saveProduct : createProduct}>
              <input 
                name="title"
                placeholder='Enter product name'
                className='border border-gray-200 px-3 py-2 rounded'
                required
                onChange={handleProductForm}
                value={productForm.title}
              />

              <input 
                type="number"
                name="price"
                placeholder='Price'
                className='border border-gray-200 px-3 py-2 rounded'
                required
                onChange={handleProductForm}
                value={productForm.price}
              />

              <input 
                type="number"
                name="discount"
                placeholder='Discount'
                className='border border-gray-200 px-3 py-2 rounded'
                required
                onChange={handleProductForm}
                value={productForm.discount}
              />

              {
                editId ?
                <button className='bg-rose-600 text-white rounded py-2 w-fit px-8 font-medium hover:bg-blue-500'>Save</button>
                :
                <button className='bg-indigo-600 text-white rounded py-2 w-fit px-8 font-medium hover:bg-blue-500'>Create</button>
              }
            </form>
            <button className='absolute top-3 right-3' onClick={()=>setOpen(false)}>
              <i className='ri-close-circle-fill'></i>
            </button>
          </div>
        }
      </div>
      <ToastContainer />
    </div>
  )
}

export default App