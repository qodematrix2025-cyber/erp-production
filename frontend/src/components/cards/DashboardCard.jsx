const DashboardCard = ({ title, count }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-gray-500">{title}</h3>
      <h1 className="text-3xl font-bold">{count}</h1>
    </div>
  );
};

export default DashboardCard;