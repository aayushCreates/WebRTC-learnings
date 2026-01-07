import { useEffect, useRef } from "react";

const Receiver = () => {
  const videoTrack = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");
    socket.onopen = () => {
      socket.send(
        JSON.stringify({
          type: "receiver",
        })
      );
    };

    socket.onmessage = async (event) => {
      const peerConnection = new RTCPeerConnection();
q
      const message = JSON.parse(event.data);

      if (message.type === "createOffer") {
        console.log("create offer on receiver side: ", peerConnection);
        await peerConnection.setRemoteDescription(message.sdp);

        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);

        peerConnection.onicecandidate = async (event) => {
          console.log("event of ice candidates on receiver side: ", event);

          if (event.candidate) {
            socket.send(
              JSON.stringify({
                type: "iceCandidates",
                candidate: event.candidate,
              })
            );
          }
        };

        socket.send(
          JSON.stringify({
            type: "createAnswer",
            answer: answer,
          })
        );
      } else if (message.type === "iceCandidate") {
        console.log("ice candidates on receiver side: ", peerConnection);
        // tickling
        await peerConnection.addIceCandidate(message);
      }

      peerConnection.ontrack = async (event)=> {
        console.log("track info on receiver side: ", event);
        const video = document.createElement("video");
        document.appendChild(video);

        video.srcObject = new MediaStream([event.track]);

        video.play();

        // if(videoTrack.current) {
        //   videoTrack.current.srcObject = new MediaStream([event.track]);
        // }

      }
    };
  }, []);

  return(
    <div>
          <h1>Receiver's SIDE</h1>
          {/* <video ref={videoTrack} /> */}
    </div>
  );
};

export default Receiver;
