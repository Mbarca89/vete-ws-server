const sendError = require("./sendError");
const client = require("../client/client")

const sendWaMessage = async (req, res) => {
    const numberRegex = /^549\d{10}$/;

    try {
        const { number, message } = req.body
        if (!number) throw Error("Ingrese el numero del destinatario")
        if (!number.match(numberRegex)) throw Error("El número es incorrecto")
        if (!message) throw Error("Ingrese el mensaje")
        await client.sendMessage(`${number}@c.us`, message, { sendSeen: false });
        return res.status(200).json({ message: "mensaje enviado" })
    } catch (error) {
        return sendError(res, error);
    }
}

module.exports = sendWaMessage
