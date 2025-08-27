import React from 'react'
import ApartmentForm from './ApartmentForm'

const AdminAddApartment: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">إضافة شقة جديدة</h1>
        <p className="text-gray-600 mt-2">املأ النموذج التالي لإضافة شقة جديدة إلى المنصة</p>
      </div>
      <ApartmentForm />
    </div>
  )
}

export default AdminAddApartment
