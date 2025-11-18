import { useMemo, useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { ShoppingCart, Package, MapPin, User, Trash2, Plus, Minus, Pill } from 'lucide-react';

export default function Cart() {
  const { items, updateQty, removeItem, clear } = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + (Number(i.medicine.price) * i.quantity), 0),
    [items]
  );

  // ✅ FIXED: Checkout function with correct payload format
  const checkout = async () => {
    if (!user) {
      return alert('Please login first to place an order');
    }

    if (items.length === 0) {
      return alert('Your cart is empty');
    }

    if (!address.trim()) {
      alert('Please enter a delivery address');
      return;
    }

    setLoading(true);
    
    try {
      console.log('🛒 Starting checkout process...');
      console.log('Cart items:', items);
      
      // ✅ FIXED: Format payload correctly for backend
      const payload = {
        medicineIds: items.map(i => i.medicine.id),
        quantities: items.map(i => i.quantity)
      };
      
      console.log('📦 Sending payload to backend:', payload);
      
      // Send sale creation request
      const response = await api.post('/api/sales', payload);
      console.log('✅ Sale created successfully:', response.data);
      
      // If delivery address is provided, create delivery record
      if (address.trim()) {
        try {
          const deliveryPayload = {
            saleId: response.data.id,
            address: address.trim(),
            status: 'PENDING'
          };
          
          console.log('🚚 Creating delivery record:', deliveryPayload);
          await api.post('/api/deliveries', deliveryPayload);
          console.log('✅ Delivery record created successfully');
        } catch (deliveryError) {
          console.warn('⚠️ Sale created but delivery record failed:', deliveryError);
          // Don't fail the entire checkout if delivery creation fails
        }
      }
      
      alert('Order placed successfully! You will receive a confirmation soon.');
      clear(); // Clear the cart
      setAddress(''); // Clear address
      
    } catch (e) {
      console.error('❌ Checkout error:', e);
      console.error('Error response:', e.response?.data);
      console.error('Error status:', e.response?.status);
      
      let errorMessage = 'Checkout failed. Please try again.';
      
      if (e.response?.status === 401) {
        errorMessage = 'Please login again to place an order.';
      } else if (e.response?.status === 400) {
        errorMessage = e.response?.data?.message || 'Invalid order data. Please check your cart.';
      } else if (e.response?.data?.message) {
        errorMessage = e.response.data.message;
      }
      
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-blue-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Cart is Empty</h1>
            <p className="text-gray-600 mb-6">Add some medicines to get started with your order.</p>
            <a 
              href="/browse" 
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Browse Medicines
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mr-4">
              <ShoppingCart className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
              <p className="text-gray-600 mt-1">{items.length} item{items.length !== 1 ? 's' : ''} in your cart</p>
            </div>
          </div>
        </div>

        {/* Cart Items */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="bg-gray-50 px-6 py-3 rounded-t-lg border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-500" />
              Cart Items
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {items.map((item, index) => (
              <div key={item.medicine.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                      <Package className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-gray-900">{item.medicine.name}</h3>
                      <p className="text-sm text-gray-600">{item.medicine.category || 'General'}</p>
                      <p className="text-sm font-medium text-blue-600">${Number(item.medicine.price).toFixed(2)} each</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    {/* Quantity Input */}
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => updateQty(item.medicine.id, Math.max(1, item.quantity - 1))}
                        className="w-7 h-7 rounded-md bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-base font-semibold w-6 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQty(item.medicine.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-md bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200"
                        disabled={item.quantity >= item.medicine.quantity}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Item Total */}
                    <div className="text-right min-w-[80px]">
                      <div className="text-base font-bold text-blue-600">
                        ${(Number(item.medicine.price) * item.quantity).toFixed(2)}
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeItem(item.medicine.id)}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md"
                      title="Remove item"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary & Checkout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Delivery Address */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-500" />
              Delivery Address
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Delivery Address *
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your complete delivery address including street, city, and postal code..."
                  rows="4"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {!user && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-500">⚠️</span>
                    <p className="text-sm text-yellow-800">
                      Please <a href="/login" className="font-medium text-blue-600">login</a> to place an order.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-500" />
              Order Summary
            </h3>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Items ({items.length})</span>
                <span className="font-medium">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery</span>
                <span className="font-medium text-green-600">FREE</span>
              </div>
              <div className="border-t border-gray-200"></div>
              <div className="flex justify-between text-lg font-bold">
                <span className="text-gray-900">Total</span>
                <span className="text-blue-600">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={checkout}
              disabled={loading || !user || !address.trim()}
              className={`w-full py-3 px-4 rounded-md font-semibold ${
                loading || !user || !address.trim() 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Processing...
                </div>
              ) : (
                `Place Order - $${total.toFixed(2)}`
              )}
            </button>

            {!user && (
              <p className="text-center text-sm text-gray-500 mt-3">
                Please login to complete your order
              </p>
            )}

            <button
              onClick={clear}
              className="w-full mt-3 py-2.5 px-4 bg-gray-200 text-gray-700 rounded-md font-semibold hover:bg-gray-300"
            >
              Clear Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}