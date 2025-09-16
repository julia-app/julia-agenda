import React, { useState } from 'react';
import { Plus, Search, User, Edit, Trash2, UserX, UserCheck } from 'lucide-react';
import DentistCard from '../components/Dentists/DentistCard';
import DentistModal from '../components/Dentists/DentistModal';
import { Dentist } from '../types';

// Dados simulados
const mockDentists: Dentist[] = [
  {
    id: '1',
    name: 'João Silva',
    email: 'joao.silva@exemplo.com',
    phoneNumber: '(11) 99999-1234',
    specialization: 'Ortodontista',
    cro: 'CRO-SP 12345',
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    workingHours: { start: '08:00', end: '17:00' },
    workingDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
    linkedUserId: 'user-1',
  },
  {
    id: '2',
    name: 'Maria Santos',
    email: 'maria.santos@exemplo.com',
    phoneNumber: '(11) 99999-5678',
    specialization: 'Periodontista',
    cro: 'CRO-SP 23456',
    isActive: true,
    createdAt: '2024-02-10T14:30:00Z',
    workingHours: { start: '09:00', end: '18:00' },
    workingDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
  },
  {
    id: '3',
    name: 'Carlos Oliveira',
    email: 'carlos.oliveira@exemplo.com',
    phoneNumber: '(11) 99999-9012',
    specialization: 'Clínico Geral',
    cro: 'CRO-SP 34567',
    isActive: false,
    createdAt: '2023-11-20T09:15:00Z',
    workingHours: { start: '08:30', end: '17:30' },
    workingDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
  },
  {
    id: '4',
    name: 'Ana Costa',
    email: 'ana.costa@exemplo.com',
    phoneNumber: '(11) 99999-3456',
    specialization: 'Endodontista',
    cro: 'CRO-SP 45678',
    isActive: true,
    createdAt: '2024-03-05T11:20:00Z',
    workingHours: { start: '07:00', end: '16:00' },
    workingDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
  },
];

const DentistsPage: React.FC = () => {
  const [dentists, setDentists] = useState<Dentist[]>(mockDentists);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDentist, setSelectedDentist] = useState<Dentist | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');

  const handleEditDentist = (dentist: Dentist) => {
    setSelectedDentist(dentist);
    setIsModalOpen(true);
  };

  const handleAddDentist = () => {
    setSelectedDentist(null);
    setIsModalOpen(true);
  };

  const handleSaveDentist = (dentistData: Omit<Dentist, 'id' | 'createdAt'>) => {
    if (selectedDentist) {
      // Editar dentista existente
      setDentists(dentists.map(d => 
        d.id === selectedDentist.id 
          ? { ...dentistData, id: selectedDentist.id, createdAt: selectedDentist.createdAt }
          : d
      ));
    } else {
      // Adicionar novo dentista
      const newDentist: Dentist = {
        ...dentistData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      setDentists([...dentists, newDentist]);
    }
    setIsModalOpen(false);
    setSelectedDentist(null);
  };

  const handleToggleActive = (dentistId: string) => {
    setDentists(dentists.map(d => 
      d.id === dentistId ? { ...d, isActive: !d.isActive } : d
    ));
  };

  const handleDeleteDentist = (dentistId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este dentista? Esta ação não pode ser desfeita.')) {
      setDentists(dentists.filter(d => d.id !== dentistId));
    }
  };

  const filteredDentists = dentists.filter((dentist) => {
    const matchesSearch = 
      dentist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dentist.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dentist.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dentist.cro.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = 
      filterActive === 'all' ||
      (filterActive === 'active' && dentist.isActive) ||
      (filterActive === 'inactive' && !dentist.isActive);

    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Dentistas</h1>
          <p className="text-gray-600">Gerencie os profissionais da sua clínica</p>
        </div>
        <button
          onClick={handleAddDentist}
          className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
        >
          <Plus size={20} className="mr-2" />
          Adicionar Dentista
        </button>
      </div>

      <div className="mb-6 space-y-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={20} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Buscar dentistas por nome, email, especialização ou CRO..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => setFilterActive('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
              filterActive === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Todos ({dentists.length})
          </button>
          <button
            onClick={() => setFilterActive('active')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
              filterActive === 'active'
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Ativos ({dentists.filter(d => d.isActive).length})
          </button>
          <button
            onClick={() => setFilterActive('inactive')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
              filterActive === 'inactive'
                ? 'bg-red-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Inativos ({dentists.filter(d => !d.isActive).length})
          </button>
        </div>
      </div>

      {filteredDentists.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <User size={48} className="mx-auto text-gray-400 mb-2" />
          <p className="text-gray-500">Nenhum dentista encontrado com os filtros aplicados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDentists.map((dentist) => (
            <DentistCard
              key={dentist.id}
              dentist={dentist}
              onEdit={handleEditDentist}
              onToggleActive={handleToggleActive}
              onDelete={handleDeleteDentist}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <DentistModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedDentist(null);
          }}
          dentist={selectedDentist}
          onSave={handleSaveDentist}
        />
      )}
    </div>
  );
};

export default DentistsPage;