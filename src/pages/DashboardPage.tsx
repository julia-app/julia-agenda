import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, PlusCircle, CalendarCheck, CalendarX, Users } from 'lucide-react';
import AppointmentCalendar from '../components/Calendar/AppointmentCalendar';
import AppointmentModal from '../components/Calendar/AppointmentModal';
import StatCard from '../components/Dashboard/StatCard';
import { Appointment, Dentist } from '../types';
import { formatDateTimeBR } from '../utils/timezone';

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
    isActive: true,
    createdAt: '2023-11-20T09:15:00Z',
    workingHours: { start: '08:30', end: '17:30' },
    workingDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
  },
];

const mockAppointments: Appointment[] = [
  {
    id: '1',
    patientName: 'Ana Costa',
    patientEmail: 'ana@exemplo.com',
    patientPhone: '(11) 99999-1234',
    dentistId: '1',
    data_agendamento: new Date().toISOString(),
    fim_agendamento: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    status: 'confirmado',
    procedure: 'Consulta',
    duracao_minutos: 60,
    origem: 'app',
  },
  {
    id: '2',
    patientName: 'Pedro Almeida',
    patientEmail: 'pedro@exemplo.com',
    patientPhone: '(11) 99999-5678',
    dentistId: '2',
    data_agendamento: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    fim_agendamento: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    status: 'pendente',
    procedure: 'Limpeza',
    duracao_minutos: 60,
    origem: 'app',
  },
  {
    id: '3',
    patientName: 'Lucia Ferreira',
    patientEmail: 'lucia@exemplo.com',
    patientPhone: '(11) 99999-9012',
    dentistId: '3',
    data_agendamento: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    fim_agendamento: new Date(Date.now() + 24 * 60 * 60 * 1000 + 90 * 60 * 1000).toISOString(),
    status: 'confirmado',
    procedure: 'Canal',
    duracao_minutos: 90,
    origem: 'julia',
  },
];

const DashboardPage: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [dentists] = useState<Dentist[]>(mockDentists);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const currentUser = { role: localStorage.getItem('userRole') || 'admin', id: 'current-user' };

  // Filtrar consultas baseado no tipo de usuário
  const visibleAppointments = currentUser.role === 'admin' 
    ? appointments 
    : appointments.filter(apt => {
        // Se for dentista, mostrar apenas suas próprias consultas
        const linkedDentist = dentists.find(d => d.linkedUserId === currentUser.id);
        return linkedDentist ? apt.dentistId === linkedDentist.id : [];
      });

  const handleAddAppointment = (appointment: Omit<Appointment, 'id'>) => {
    const newAppointment: Appointment = {
      ...appointment,
      id: Date.now().toString(),
    };
    setAppointments([...appointments, newAppointment]);
    setIsAppointmentModalOpen(false);
  };

  // Calcular estatísticas
  const todaysAppointments = visibleAppointments.filter(
    (apt) => {
      const appointmentDate = new Date(apt.data_agendamento);
      const today = new Date();
      return appointmentDate.toDateString() === today.toDateString();
    }
  );
  const confirmedAppointments = visibleAppointments.filter(
    (apt) => apt.status === 'confirmado'
  );
  const cancelledAppointments = visibleAppointments.filter(
    (apt) => apt.status === 'cancelado'
  );

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {currentUser.role === 'admin' ? 'Painel Administrativo' : 'Minha Agenda'}
        </h1>
        <p className="text-gray-600">
          {currentUser.role === 'admin' 
            ? 'Visão geral de toda a clínica odontológica' 
            : 'Suas consultas e agenda pessoal'
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Consultas Hoje"
          value={todaysAppointments.length}
          icon={<Calendar size={24} />}
          change={{ value: 5, type: 'increase' }}
          bgColor="bg-blue-100"
          iconColor="text-blue-600"
        />
        {currentUser.role === 'admin' && (
          <StatCard
          title="Total de Dentistas"
            value={dentists.filter(d => d.isActive).length}
          icon={<User size={24} />}
          bgColor="bg-green-100"
          iconColor="text-green-600"
        />
        )}
        <StatCard
          title="Consultas Confirmadas"
          value={confirmedAppointments.length}
          icon={<CalendarCheck size={24} />}
          change={{ value: 8, type: 'increase' }}
          bgColor="bg-teal-100"
          iconColor="text-teal-600"
        />
        <StatCard
          title="Consultas Canceladas"
          value={cancelledAppointments.length}
          icon={<CalendarX size={24} />}
          change={{ value: 2, type: 'decrease' }}
          bgColor="bg-red-100"
          iconColor="text-red-600"
        />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Próximas Consultas
          </h2>
          <div className="flex space-x-2">
            <button 
              onClick={() => setIsAppointmentModalOpen(true)}
              className="flex items-center text-blue-600 hover:text-blue-800"
            >
              <PlusCircle size={20} className="mr-1" />
              Nova Consulta
            </button>
            <Link 
              to="/appointments"
              className="flex items-center text-gray-600 hover:text-gray-800"
            >
              <Calendar size={20} className="mr-1" />
              Ver Todos
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paciente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data e Horário
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dentista
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Procedimento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {visibleAppointments.slice(0, 5).map((appointment) => {
                const dentist = dentists.find((d) => d.id === appointment.dentistId);
                return (
                  <tr key={appointment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {appointment.patientName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {appointment.patientEmail}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDateTimeBR(appointment.data_agendamento)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Duração: {appointment.duracao_minutos} min
                      </div>
                      <div className="text-sm text-gray-400">
                        {appointment.origem === 'app' ? 'Sistema' : 'Júl.IA'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        Dr. {dentist?.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {dentist?.specialization}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appointment.procedure}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          appointment.status === 'confirmado'
                            ? 'bg-green-100 text-green-800'
                            : appointment.status === 'cancelado'
                            ? 'bg-red-100 text-red-800'
                            : appointment.status === 'concluido'
                            ? 'bg-gray-100 text-gray-800'
                            : appointment.status === 'falta'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {appointment.status === 'confirmado' ? 'Confirmado' :
                         appointment.status === 'cancelado' ? 'Cancelado' :
                         appointment.status === 'concluido' ? 'Concluído' :
                         appointment.status === 'falta' ? 'Falta' : 'Pendente'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          {currentUser.role === 'admin' ? 'Calendário Geral' : 'Meu Calendário'}
        </h2>
        <AppointmentCalendar
          appointments={visibleAppointments}
          dentists={dentists}
          onAddAppointment={handleAddAppointment}
        />
      </div>

      {currentUser.role === 'admin' && (
        <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">
              Dentistas da Clínica
          </h2>
          <button className="flex items-center text-blue-600 hover:text-blue-800">
            <Users size={20} className="mr-1" />
            Ver Todos
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {dentists.filter(d => d.isActive).slice(0, 6).map((dentist) => (
            <div
              key={dentist.id}
              className="p-4 border rounded-lg flex items-center"
            >
              <div className="bg-blue-100 p-3 rounded-full mr-3">
                <User size={20} className="text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium">Dr. {dentist.name}</h3>
                <p className="text-sm text-gray-500">
                  {dentist.specialization}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {isAppointmentModalOpen && (
        <AppointmentModal
          isOpen={isAppointmentModalOpen}
          onClose={() => setIsAppointmentModalOpen(false)}
          date={new Date()}
          dentists={dentists}
          onSave={handleAddAppointment}
        />
      )}

    </div>
  );
};

export default DashboardPage;