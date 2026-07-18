import API from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  Applied: {
    color: 'border-blue-400',
    bg: 'bg-blue-50',
    badge: 'bg-blue-100 text-blue-700',
    emoji: '📋'
  },
  Interview: {
    color: 'border-yellow-400',
    bg: 'bg-yellow-50',
    badge: 'bg-yellow-100 text-yellow-700',
    emoji: '🤝'
  },
  Offer: {
    color: 'border-green-400',
    bg: 'bg-green-50',
    badge: 'bg-green-100 text-green-700',
    emoji: '🎉'
  },
  Rejected: {
    color: 'border-red-400',
    bg: 'bg-red-50',
    badge: 'bg-red-100 text-red-700',
    emoji: '❌'
  },
};

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

// Single Card
const KanbanCard = ({ app, onStatusChange, onDelete }) => {
  const config = STATUS_CONFIG[app.status];

  return (
    <div className={`bg-white rounded-lg shadow-sm p-4 
      border-l-4 ${config.color} hover:shadow-md 
      transition cursor-pointer`}>
      
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-gray-800 text-sm">
          {app.companyName}
        </h3>
        <button
          onClick={() => onDelete(app.id)}
          className="text-gray-300 hover:text-red-400 
            transition text-xs ml-2">
          ✕
        </button>
      </div>

      <p className="text-gray-500 text-xs mb-2">
        {app.jobTitle}
      </p>

      <p className="text-gray-400 text-xs mb-3">
        📅 {new Date(app.appliedDate)
          .toLocaleDateString('en-PK')}
      </p>

      {/* Move Buttons */}
      <div className="flex gap-1 flex-wrap">
        {STATUSES.filter(s => s !== app.status).map(s => (
          <button
            key={s}
            onClick={() => onStatusChange(app.id, s)}
            className="text-xs bg-gray-100 hover:bg-gray-200 
              text-gray-600 px-2 py-1 rounded transition">
            → {s}
          </button>
        ))}
      </div>
    </div>
  );
};

// Single Column
const KanbanColumn = ({ status, apps, onStatusChange, onDelete }) => {
  const config = STATUS_CONFIG[status];

  return (
    <div className={`flex-1 min-w-60 rounded-xl p-4 
      ${config.bg} border-t-4 ${config.color}`}>
      
      {/* Column Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-gray-700">
          {config.emoji} {status}
        </h2>
        <span className={`text-xs px-2 py-1 rounded-full 
          font-bold ${config.badge}`}>
          {apps.length}
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {apps.length === 0 ? (
          <div className="text-center py-8 text-gray-300 
            text-sm border-2 border-dashed border-gray-200 
            rounded-lg">
            No applications
          </div>
        ) : (
          apps.map(app => (
            <KanbanCard
              key={app.id}
              app={app}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
};

// Main Kanban Board
const KanbanBoard = ({ applications, onRefresh }) => {

  const handleStatusChange = async (id, newStatus) => {
    try {
      await API.put(`/jobapplications/${id}`, 
        { status: newStatus });
      toast.success(`Moved to ${newStatus}!`);
      onRefresh();
    } catch (err) {
      toast.error('Failed to update status!');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await API.delete(`/jobapplications/${id}`);
      toast.success('Deleted!');
      onRefresh();
    } catch (err) {
      toast.error('Failed to delete!');
    }
  };

  // Group by status
  const grouped = STATUSES.reduce((acc, status) => {
    acc[status] = applications.filter(a => a.status === status);
    return acc;
  }, {});

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {STATUSES.map(status => (
        <KanbanColumn
          key={status}
          status={status}
          apps={grouped[status]}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
};

export default KanbanBoard;