import { useEffect, useState } from "react";

const Sender = () => {
  const [socket, setSocket] = useState<WebSocket | null>(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");
    socket.onopen = () => {
      socket.send(
        JSON.stringify({
          type: "sender",
        })
      );
    };
    setSocket(socket);
  }, []);

  const handleSendVideo = async () => {
    if (!socket) return;
    const peerConnection = new RTCPeerConnection();


    //  onNegotiationNeeded is applied because if other ice candidates and other tracks will added in future then that should know on the receiver side
    peerConnection.onnegotiationneeded = async ()=> {
      console.log("PeerConnection on negotiation needed in sender side: ", peerConnection);
      const offer = await peerConnection.createOffer();
  
      await peerConnection.setLocalDescription(offer);

      socket.send(
        JSON.stringify({
          type: "createOffer",
          offer: offer,
        })
      );
    }

    peerConnection.onicecandidate = async (event) => {
      console.log("event of ice candidates on sender side: ", event);

      if (event.candidate) {
        socket.send(
          JSON.stringify({
            type: "iceCandidates",
            candidate: event.candidate,
          })
        );
      }
    };

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);

      if (message.type === "createAnswer") {
        console.log("create answer on sender side")
        await peerConnection.setRemoteDescription(message.sdp);
      } else if (message.type === "iceCandidate") {   
        // tickling
        await peerConnection.addIceCandidate(message);
      }
    };

    //  share entire screen
    const screen = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true
    });

    //  share only camera thing
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });
    console.log("stream: ", stream);

    peerConnection.addTrack(stream.getVideoTracks()[0]);
    // peerConnection.addTrack(stream.getAudioTracks()[0]);
    
  };

  return (
    <div>
      <button onClick={handleSendVideo}>Send video</button>
    </div>
  );
};

export default Sender;
