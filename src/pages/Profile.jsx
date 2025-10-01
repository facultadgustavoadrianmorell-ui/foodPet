// src/pages/Profile.jsx - COMPLETO Y MEJORADO
import { useState, useEffect } from "react";
import { 
  User, MapPin, CreditCard, Settings, Bell, Shield, 
  Edit3, Plus, Trash2, CheckCircle, Eye, EyeOff,
  Save, X, Camera
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useUserProfileStore from "../store/userProfile"; // NUEVO
import ProtectedRoute from "../components/ProtectedRoute";

function ProfilePage() {
  const { user, logout } = useAuth();
  const { 
    profile, 
    addresses, 
    paymentMethods, 
    notifications,
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    updateNotifications
  } = useUserProfileStore(); // NUEVO
  
  const [activeTab, setActiveTab] = useState("personal");
  const [isEditing, setIsEditing] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [localProfile, setLocalProfile] = useState(profile);
  const [newAddress, setNewAddress] = useState(getEmptyAddress());
  const [newPayment, setNewPayment] = useState(getEmptyPaymentMethod());
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // NUEVO: Sincronizar con datos del usuario de Auth
  useEffect(() => {
    if (user && !profile.name) {
      updateProfile({
        name: user.name,
        email: user.email,
        avatar: user.avatar
      });
      setLocalProfile({
        name: user.name,
        email: user.email,
        avatar: user.avatar
      });
    }
  }, [user, profile, updateProfile]);

  function getEmptyAddress() {
    return {
      name: "",
      street: "",
      city: "",
      province: "",
      postalCode: "",
      isDefault: false
    };
  }

  function getEmptyPaymentMethod() {
    return {
      type: "credit",
      brand: "visa",
      cardNumber: "",
      cardName: "",
      expiry: "",
      cvv: "",
      isDefault: false
    };
  }

  const tabs = [
    { id: "personal", label: "Datos Personales", icon: User },
    { id: "addresses", label: "Direcciones", icon: MapPin },
    { id: "payments", label: "Métodos de Pago", icon: CreditCard },
    { id: "notifications", label: "Notificaciones", icon: Bell },
    { id: "security", label: "Seguridad", icon: Shield }
  ];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(localProfile);
    setIsEditing(false);
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    addAddress(newAddress);
    setNewAddress(getEmptyAddress());
    setShowAddAddress(false);
  };

  const handleAddPayment = (e) => {
    e.preventDefault();
    // Simular datos de tarjeta (en una app real esto iría encriptado)
    const paymentToAdd = {
      ...newPayment,
      last4: newPayment.cardNumber.slice(-4)
    };
    addPaymentMethod(paymentToAdd);
    setNewPayment(getEmptyPaymentMethod());
    setShowAddPayment(false);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    // Aquí iría la lógica para cambiar contraseña
    alert("Contraseña cambiada exitosamente");
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    });
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Mi Cuenta</h1>
          <p className="text-gray-600">Gestioná tu información personal y preferencias</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar de Navegación */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              {/* Información del usuario */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                <div className="relative">
                  <div className="w-16 h-16 bg-sky-500 rounded-full flex items-center justify-center text-white font-semibold text-xl">
                    {profile.avatar || user?.avatar || "U"}
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center text-white text-xs">
                    <Camera size={12} />
                  </button>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{profile.name || user?.name}</h3>
                  <p className="text-sm text-gray-600">{profile.email || user?.email}</p>
                </div>
              </div>

              {/* Navegación */}
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-3 w-full p-3 rounded-lg text-left transition ${
                        activeTab === tab.id
                          ? "bg-sky-100 text-sky-600 font-semibold"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <Icon size={20} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
                
                {/* Botón de cerrar sesión */}
                <button
                  onClick={logout}
                  className="flex items-center gap-3 w-full p-3 rounded-lg text-left text-red-600 hover:bg-red-50 transition mt-4"
                >
                  <Settings size={20} />
                  <span>Cerrar Sesión</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Contenido Principal */}
          <div className="lg:col-span-3">
            {/* Datos Personales */}
            {activeTab === "personal" && (
              <PersonalInfo 
                profile={localProfile}
                setProfile={setLocalProfile}
                isEditing={isEditing}
                setIsEditing={setIsEditing}
                onSave={handleSaveProfile}
              />
            )}

            {/* Direcciones */}
            {activeTab === "addresses" && (
              <Addresses 
                addresses={addresses}
                showAddForm={showAddAddress}
                setShowAddForm={setShowAddAddress}
                newAddress={newAddress}
                setNewAddress={setNewAddress}
                onAddAddress={handleAddAddress}
                onSetDefault={setDefaultAddress}
                onDelete={deleteAddress}
              />
            )}

            {/* Métodos de Pago */}
            {activeTab === "payments" && (
              <PaymentMethods 
                paymentMethods={paymentMethods}
                showAddForm={showAddPayment}
                setShowAddForm={setShowAddPayment}
                newPayment={newPayment}
                setNewPayment={setNewPayment}
                onAddPayment={handleAddPayment}
                onSetDefault={setDefaultPaymentMethod}
                onDelete={deletePaymentMethod}
                showPasswords={showPasswords}
                togglePasswordVisibility={togglePasswordVisibility}
              />
            )}

            {/* Notificaciones */}
            {activeTab === "notifications" && (
              <Notifications 
                notifications={notifications}
                onUpdate={updateNotifications}
              />
            )}

            {/* Seguridad */}
            {activeTab === "security" && (
              <Security 
                passwordData={passwordData}
                setPasswordData={setPasswordData}
                showPasswords={showPasswords}
                togglePasswordVisibility={togglePasswordVisibility}
                onChangePassword={handlePasswordChange}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Componente para Datos Personales
function PersonalInfo({ profile, setProfile, isEditing, setIsEditing, onSave }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Datos Personales</h2>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 text-sky-600 hover:text-sky-700"
          >
            <Edit3 size={18} />
            Editar
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-700"
            >
              <X size={18} />
              Cancelar
            </button>
            <button
              onClick={onSave}
              className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700"
            >
              <Save size={18} />
              Guardar
            </button>
          </div>
        )}
      </div>

      <form onSubmit={onSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre Completo *
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({...profile, name: e.target.value})}
              disabled={!isEditing}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({...profile, email: e.target.value})}
              disabled={!isEditing}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Teléfono *
            </label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({...profile, phone: e.target.value})}
              disabled={!isEditing}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              DNI
            </label>
            <input
              type="text"
              value={profile.dni}
              onChange={(e) => setProfile({...profile, dni: e.target.value})}
              disabled={!isEditing}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-gray-100"
            />
          </div>
        </div>

        {isEditing && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-700">
              💡 Los cambios se guardarán automáticamente cuando hagas click en "Guardar"
            </p>
          </div>
        )}
      </form>
    </div>
  );
}

// Componente para Direcciones
function Addresses({ 
  addresses, 
  showAddForm, 
  setShowAddForm, 
  newAddress, 
  setNewAddress, 
  onAddAddress, 
  onSetDefault, 
  onDelete 
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Direcciones de Envío</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 transition"
        >
          <Plus size={18} />
          Agregar Dirección
        </button>
      </div>

      {/* Formulario para agregar dirección */}
      {showAddForm && (
        <form onSubmit={onAddAddress} className="bg-gray-50 p-6 rounded-lg mb-6 border">
          <h3 className="font-semibold mb-4 text-lg">Nueva Dirección</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre (ej: Casa, Trabajo) *
              </label>
              <input
                type="text"
                value={newAddress.name}
                onChange={(e) => setNewAddress({...newAddress, name: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dirección Completa *
              </label>
              <input
                type="text"
                placeholder="Calle, número, piso, departamento"
                value={newAddress.street}
                onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ciudad *
              </label>
              <input
                type="text"
                value={newAddress.city}
                onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Provincia *
              </label>
              <input
                type="text"
                value={newAddress.province}
                onChange={(e) => setNewAddress({...newAddress, province: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código Postal *
              </label>
              <input
                type="text"
                value={newAddress.postalCode}
                onChange={(e) => setNewAddress({...newAddress, postalCode: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                checked={newAddress.isDefault}
                onChange={(e) => setNewAddress({...newAddress, isDefault: e.target.checked})}
                className="rounded text-sky-600"
                id="default-address"
              />
              <label htmlFor="default-address" className="text-sm text-gray-700">
                Establecer como dirección principal
              </label>
            </div>
          </div>
          <div className="flex gap-2 mt-6">
            <button
              type="submit"
              className="bg-sky-600 text-white px-6 py-2 rounded-lg hover:bg-sky-700 transition font-medium"
            >
              Guardar Dirección
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition font-medium"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Lista de direcciones */}
      <div className="space-y-4">
        {addresses.length === 0 ? (
          <div className="text-center py-12">
            <MapPin size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              No tenés direcciones guardadas
            </h3>
            <p className="text-gray-500 mb-6">
              Agregá una dirección para agilizar tus compras
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-sky-600 text-white px-6 py-2 rounded-lg hover:bg-sky-700 transition"
            >
              Agregar Primera Dirección
            </button>
          </div>
        ) : (
          addresses.map((address) => (
            <div key={address.id} className="border border-gray-200 rounded-lg p-6 hover:border-sky-300 transition">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="font-semibold text-lg">{address.name}</h3>
                    {address.isDefault && (
                      <span className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle size={14} />
                        Principal
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 text-gray-600">
                    <p className="font-medium">{address.street}</p>
                    <p>
                      {address.city}, {address.province} - {address.postalCode}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  {!address.isDefault && (
                    <button
                      onClick={() => onSetDefault(address.id)}
                      className="text-sky-600 hover:text-sky-700 text-sm font-medium"
                    >
                      Establecer principal
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(address.id)}
                    className="text-red-600 hover:text-red-700 p-2"
                    title="Eliminar dirección"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Componente para Métodos de Pago
function PaymentMethods({ 
  paymentMethods, 
  showAddForm, 
  setShowAddForm, 
  newPayment, 
  setNewPayment, 
  onAddPayment, 
  onSetDefault, 
  onDelete,
  showPasswords,
  togglePasswordVisibility
}) {
  const getCardIcon = (brand) => {
    const icons = {
      visa: "💳",
      mastercard: "💳",
      amex: "💳",
      default: "💳"
    };
    return icons[brand] || icons.default;
  };

  const formatCardNumber = (number) => {
    return "•••• •••• •••• " + number;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Métodos de Pago</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 transition"
        >
          <Plus size={18} />
          Agregar Tarjeta
        </button>
      </div>

      {/* Formulario para agregar tarjeta */}
      {showAddForm && (
        <form onSubmit={onAddPayment} className="bg-gray-50 p-6 rounded-lg mb-6 border">
          <h3 className="font-semibold mb-4 text-lg">Nueva Tarjeta</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Tarjeta
              </label>
              <select
                value={newPayment.type}
                onChange={(e) => setNewPayment({...newPayment, type: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="credit">Crédito</option>
                <option value="debit">Débito</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Marca
              </label>
              <select
                value={newPayment.brand}
                onChange={(e) => setNewPayment({...newPayment, brand: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="visa">Visa</option>
                <option value="mastercard">Mastercard</option>
                <option value="amex">American Express</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de Tarjeta *
              </label>
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                value={newPayment.cardNumber}
                onChange={(e) => setNewPayment({...newPayment, cardNumber: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
                maxLength={19}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre en la Tarjeta *
              </label>
              <input
                type="text"
                placeholder="JUAN PEREZ"
                value={newPayment.cardName}
                onChange={(e) => setNewPayment({...newPayment, cardName: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vencimiento *
                </label>
                <input
                  type="text"
                  placeholder="MM/AA"
                  value={newPayment.expiry}
                  onChange={(e) => setNewPayment({...newPayment, expiry: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CVV *
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? "text" : "password"}
                    placeholder="123"
                    value={newPayment.cvv}
                    onChange={(e) => setNewPayment({...newPayment, cvv: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    required
                    maxLength={4}
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("new")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
            <div className="md:col-span-2 flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                checked={newPayment.isDefault}
                onChange={(e) => setNewPayment({...newPayment, isDefault: e.target.checked})}
                className="rounded text-sky-600"
                id="default-payment"
              />
              <label htmlFor="default-payment" className="text-sm text-gray-700">
                Establecer como método de pago principal
              </label>
            </div>
          </div>
          <div className="flex gap-2 mt-6">
            <button
              type="submit"
              className="bg-sky-600 text-white px-6 py-2 rounded-lg hover:bg-sky-700 transition font-medium"
            >
              Guardar Tarjeta
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition font-medium"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Lista de métodos de pago */}
      <div className="space-y-4">
        {paymentMethods.length === 0 ? (
          <div className="text-center py-12">
            <CreditCard size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              No tenés métodos de pago guardados
            </h3>
            <p className="text-gray-500 mb-6">
              Agregá una tarjeta para agilizar tus compras
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-sky-600 text-white px-6 py-2 rounded-lg hover:bg-sky-700 transition"
            >
              Agregar Primera Tarjeta
            </button>
          </div>
        ) : (
          paymentMethods.map((method) => (
            <div key={method.id} className="border border-gray-200 rounded-lg p-6 hover:border-sky-300 transition">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{getCardIcon(method.brand)}</span>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold capitalize">
                        {method.brand} {method.type === 'credit' ? 'Crédito' : 'Débito'}
                      </h3>
                      {method.isDefault && (
                        <span className="bg-green-100 text-green-800 text-sm px-2 py-1 rounded-full">
                          Principal
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600">
                      {formatCardNumber(method.last4)} - Expira {method.expiry}
                    </p>
                    <p className="text-sm text-gray-500">{method.cardName}</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  {!method.isDefault && (
                    <button
                      onClick={() => onSetDefault(method.id)}
                      className="text-sky-600 hover:text-sky-700 text-sm font-medium"
                    >
                      Establecer principal
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(method.id)}
                    className="text-red-600 hover:text-red-700 p-2"
                    title="Eliminar tarjeta"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Componente para Notificaciones
function Notifications({ notifications, onUpdate }) {
  const notificationOptions = [
    {
      key: "email",
      label: "Notificaciones por Email",
      description: "Recibir notificaciones importantes por email"
    },
    {
      key: "promotions",
      label: "Promociones y Ofertas", 
      description: "Ofertas especiales y descuentos exclusivos"
    },
    {
      key: "orderUpdates",
      label: "Actualizaciones de Pedidos",
      description: "Estado de tus pedidos y envíos"
    },
    {
      key: "stockAlerts", 
      label: "Alertas de Stock",
      description: "Notificaciones cuando productos vuelvan a estar disponibles"
    },
    {
      key: "newsletter",
      label: "Newsletter Semanal",
      description: "Resumen semanal con novedades y consejos"
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold mb-6">Preferencias de Notificaciones</h2>
      
      <div className="space-y-6">
        {notificationOptions.map((option) => (
          <div key={option.key} className="flex justify-between items-start py-4 border-b border-gray-100 last:border-b-0">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">{option.label}</h3>
              <p className="text-sm text-gray-600 mt-1">{option.description}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifications[option.key]}
                onChange={(e) => onUpdate({ [option.key]: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-600"></div>
            </label>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          💡 Puedes cambiar estas preferencias en cualquier momento. Las notificaciones importantes sobre tus pedidos siempre estarán activas.
        </p>
      </div>
    </div>
  );
}

// Componente para Seguridad
function Security({ passwordData, setPasswordData, showPasswords, togglePasswordVisibility, onChangePassword }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold mb-6">Seguridad</h2>
      
      <div className="space-y-8">
        {/* Cambio de contraseña */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cambiar Contraseña</h3>
          <form onSubmit={onChangePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña Actual
              </label>
              <div className="relative">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("current")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nueva Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("new")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirmar Nueva Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("confirm")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="bg-sky-600 text-white px-6 py-2 rounded-lg hover:bg-sky-700 transition font-medium"
            >
              Cambiar Contraseña
            </button>
          </form>
        </div>

        {/* Sesiones activas */}
        <div className="border-t pt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sesiones Activas</h3>
          <div className="space-y-3">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">Dispositivo Actual</p>
                  <p className="text-sm text-gray-600">Chrome en Windows - Hace 2 horas</p>
                </div>
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                  Activa
                </span>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg opacity-60">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">iPhone 13</p>
                  <p className="text-sm text-gray-600">Safari en iOS - Hace 3 días</p>
                </div>
                <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                  Inactiva
                </span>
              </div>
            </div>
          </div>
          
          <button className="mt-4 text-sky-600 hover:text-sky-700 text-sm font-medium">
            Cerrar todas las sesiones excepto la actual
          </button>
        </div>
      </div>
    </div>
  );
}

// Exportar con protección de ruta
export default function Profile() {
  return (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  );
}