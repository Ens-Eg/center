
function AudioPlay({ src }) {

  return (
    <div className="" >
      <audio controls className="w-full">
        <source src={src}  />
        Your browser does not support the audio element.
      </audio>
    </div>
  );
}

export default AudioPlay;
