import { useState, useEffect } from 'react';
import { Phone, Calendar, MessageCircle, ShoppingCart, Trash2, Loader2, ChevronDown } from 'lucide-react';
import ConfirmModal from '../../ui/ConfirmModal';
import AlertModal from '../../ui/AlertModal';
import ConvertToOrderModal from './inquiries/ConvertToOrderModal';

function extractProductFromInquiry(msg) {
  if (!msg) return '';
  if (typeof msg.subject === 'string' && msg.subject.startsWith('Order Inquiry:')) {
    return msg.subject.slice('Order Inquiry:'.length).trim();
  }
  if (typeof msg.message === 'string') {
    const match = msg.message.match(/^Inquiring about:\s*(.+)$/m);
    if (match?.[1]) return match[1].trim();
  }
  return '';
}

function InquiriesTab() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedInquiries, setExpandedInquiries] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [orderType, setOrderType] = useState('standard');
  const [formData, setFormData] = useState({ amount: '', advance: '', address: '', product: '', customDesc: '', customImage: null, file: null });
  const [isConverting, setIsConverting] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });
  const [alertModal, setAlertModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });

  const showAlert = (title, message, type = 'error') => setAlertModal({ isOpen: true, title, message, type });

  useEffect(() => {
    fetch('/api/messages', { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } })
      .then((res) => res.json())
      .then((data) => setMessages(Array.isArray(data) ? data : []))
      .catch((error) => console.error('Error fetching messages:', error))
      .finally(() => setIsLoading(false));
  }, []);

  const executeDelete = async () => {
    const id = confirmModal.id;
    setConfirmModal({ isOpen: false, id: null });
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      });
      if (res.ok) setMessages((prev) => prev.filter((m) => m._id !== id));
      else showAlert('Error', 'Failed to delete message');
    } catch { showAlert('Error', 'An error occurred while deleting'); }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/messages/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, status: newStatus } : m)));
      else showAlert('Error', 'Failed to update status');
    } catch { showAlert('Error', 'An error occurred while updating status'); }
  };

  const openConvertModal = (msg) => {
    setSelectedInquiry(msg);
    setFormData({ amount: '', advance: '', address: '', product: extractProductFromInquiry(msg), customDesc: '', customImage: null, file: null });
    setIsModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setFormData((prev) => ({ ...prev, customImage: URL.createObjectURL(file), file }));
  };

  const handleConvertToOrder = async (e) => {
    e.preventDefault();
    setIsConverting(true);
    try {
      const submitData = new FormData();
      submitData.append('customer', selectedInquiry.name);
      submitData.append('phone', selectedInquiry.phone);
      submitData.append('address', formData.address);
      submitData.append('productType', orderType === 'standard' ? 'Standard' : 'Custom');
      submitData.append('amount', formData.amount || 0);
      submitData.append('advance', formData.advance || 0);
      if (orderType === 'standard') submitData.append('productName', formData.product);
      else {
        submitData.append('customDesc', formData.customDesc);
        if (formData.file) submitData.append('image', formData.file);
      }

      const resOrder = await fetch('/api/orders', {
        method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }, body: submitData,
      });
      const orderResult = await resOrder.json();
      if (resOrder.ok) {
        await handleStatusChange(selectedInquiry._id, 'Converted');
        showAlert('Success', 'Order Created Successfully!\nCheck the Orders tab to view details.', 'success');
        setIsModalOpen(false);
      } else showAlert('Error', orderResult.message || 'Failed to create order');
    } catch { showAlert('Error', 'An error occurred while converting.'); } finally { setIsConverting(false); }
  };

  return (
    <div className="space-y-6">
      <div className="bg-bg-card p-6 rounded-3xl shadow-sm border border-border">
        <h2 className="text-xl font-bold text-text mb-6">Customer Inquiries</h2>
        {isLoading ? (
          <div className="flex justify-center items-center p-10 text-primary"><Loader2 size={32} className="animate-spin" /></div>
        ) : messages.length === 0 ? (
          <p className="text-text-light text-center py-8">No inquiries found.</p>
        ) : (
          <div className="space-y-3 md:space-y-4">
            {messages.map((msg) => {
              const isExpanded = expandedInquiries[msg._id];
              return (
                <div key={msg._id} className={`rounded-2xl border transition-all overflow-hidden ${msg.status === 'Unread' ? 'border-primary bg-primary/5' : 'border-border bg-bg-card'}`}>
                  <div className="flex items-center justify-between p-4 md:p-6 cursor-pointer md:cursor-default" onClick={() => setExpandedInquiries((prev) => ({ ...prev, [msg._id]: !prev[msg._id] }))}>
                    <div>
                      <h3 className="font-bold text-sm md:text-lg text-text flex items-center gap-2 flex-wrap">
                        {msg.name}
                        {msg.status === 'Unread' && <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] md:text-xs">New</span>}
                        {msg.status === 'Converted' && <span className="px-2 py-0.5 rounded-full bg-green-500 text-white text-[10px] md:text-xs">Order</span>}
                      </h3>
                      <div className="text-xs md:text-sm text-text-light flex items-center gap-3 md:gap-4 mt-1">
                        <span className="flex items-center gap-1"><Phone size={12} /> {msg.phone}</span>
                        <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(msg.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <ChevronDown size={18} className={`text-text-light transition-transform duration-300 md:hidden shrink-0 ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>

                  <div className={`overflow-hidden transition-all duration-300 ease-in-out md:!max-h-[600px] md:!opacity-100 ${isExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="px-4 pb-4 md:px-6 md:pb-6 pt-0 border-t border-border">
                      <div className="flex flex-wrap items-center gap-2 md:gap-3 mt-4 mb-4">
                        <select
                          value={msg.status} onChange={(e) => handleStatusChange(msg._id, e.target.value)}
                          className={`text-[10px] md:text-xs font-bold px-2 md:px-3 py-1 md:py-1.5 rounded-full outline-none border border-transparent cursor-pointer ${
                            msg.status === 'Unread' ? 'bg-yellow-100 text-yellow-700' : msg.status === 'Converted' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          <option value="Unread">Unread</option><option value="Read">Read</option><option value="Replied">Replied</option><option value="Converted">Converted</option>
                        </select>
                        <a href={`https://wa.me/${msg.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 bg-[#25D366]/10 text-[#25D366] px-3 py-1 md:py-1.5 rounded-xl text-xs md:text-sm font-bold hover:bg-[#25D366] hover:text-white transition-colors">
                          <MessageCircle size={14} /> Reply
                        </a>
                        {msg.status !== 'Converted' && (
                          <button type="button" onClick={() => openConvertModal(msg)} className="flex items-center gap-1.5 px-3 py-1 md:py-1.5 bg-primary text-white rounded-xl text-xs md:text-sm font-bold hover:bg-primary-dark transition-colors cursor-pointer">
                            <ShoppingCart size={14} /> Convert
                          </button>
                        )}
                        <button type="button" onClick={() => setConfirmModal({ isOpen: true, id: msg._id })} className="px-3 py-1 md:py-1.5 bg-red-100 text-red-600 rounded-xl text-xs md:text-sm font-bold hover:bg-red-200 transition-colors cursor-pointer" title="Delete Inquiry">
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="bg-bg-alt p-3 md:p-4 rounded-xl border border-border">
                        <p className="font-bold text-xs md:text-sm text-text mb-1">Subject: {msg.subject}</p>
                        <p className="text-text text-xs md:text-sm whitespace-pre-wrap">{msg.message}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConvertToOrderModal
        isOpen={isModalOpen} selectedInquiry={selectedInquiry} orderType={orderType} setOrderType={setOrderType}
        formData={formData} setFormData={setFormData} handleImageChange={handleImageChange}
        handleConvertToOrder={handleConvertToOrder} isConverting={isConverting} onClose={() => setIsModalOpen(false)}
      />
      <ConfirmModal isOpen={confirmModal.isOpen} onClose={() => setConfirmModal({ isOpen: false, id: null })} onConfirm={executeDelete} title="Delete Message" message="Are you sure you want to delete this message? This action cannot be undone." confirmText="Yes, Delete" />
      <AlertModal isOpen={alertModal.isOpen} onClose={() => setAlertModal((p) => ({ ...p, isOpen: false }))} title={alertModal.title} message={alertModal.message} type={alertModal.type} />
    </div>
  );
}

export default InquiriesTab;
