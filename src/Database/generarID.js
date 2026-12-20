const generarID = (nombre) => {
  if (!nombre) return "invitado";
  return nombre.toLowerCase().replace(/\s/g, "");
};

export default generarID;
