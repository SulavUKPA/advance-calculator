function ServiceNameInput({ serviceName, setServiceName }) {
  return (
    <div>
      <h2>Service Name</h2>
      <input
        style={{ width: "100%", padding: 8, marginBottom: 20 }}
        placeholder="Enter Service Name"
        value={serviceName}
        onChange={(e) => setServiceName(e.target.value)}
      />
    </div>
  );
}

export default ServiceNameInput;
