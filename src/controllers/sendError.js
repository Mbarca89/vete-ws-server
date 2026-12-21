module.exports = (res, error) => {
  const status = error.statusCode || 400;
  const messages = {
    503: "WhatsApp no disponible. No se inició el envío.",
    504: "Estado incierto: tiempo de espera agotado. Verificar el chat antes de reenviar.",
    502: "Estado incierto: WhatsApp no confirmó el envío. Verificar el chat antes de reenviar.",
  };
  console.error("WhatsApp send error", status, error.message);
  return res.status(status).json({ message: messages[status] || error.message });
};
