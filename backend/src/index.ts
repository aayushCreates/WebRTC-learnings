import { WebSocket, WebSocketServer } from "ws";

const wss = new WebSocketServer({
  port: 8080,
});

let senderSocket: WebSocket | null = null;
let receiverSocket: WebSocket | null = null;

wss.on("connection", (ws) => {
  ws.on("message", (data: any) => {
    const message = JSON.parse(data);

    if (message.type === "sender") {
      console.log("sender");
      senderSocket = ws;
    } else if (message.type === "receiver") {
      console.log("receiver");
      receiverSocket = ws;
    } else if (message.type === "createOffer") {
      console.log("create offer");
      if (ws !== senderSocket) {
        return;
      }
      receiverSocket?.send(
        JSON.stringify({
          type: "Offer",
          offer: message.offer,
        })
      );
    } else if (message.type === "createAnswer") {
      console.log("create answer");
      if (ws !== receiverSocket) {
        return;
      }
      senderSocket?.send(
        JSON.stringify({
          type: "answer",
          offer: message.answer,
        })
      );
    } else if (message.type === "iceCandidates") {
      console.log("ice candidates")
      if (ws === senderSocket) {
        receiverSocket?.send(
          JSON.stringify({
            type: "ice_candidates",
            iceCandidates: message.iceCandidates,
          })
        );
      } else if (ws === receiverSocket) {
        senderSocket?.send(
          JSON.stringify({
            type: "iceCandidates",
            iceCandidates: message.iceCandidates,
          })
        );
      }
    }
  });
});
