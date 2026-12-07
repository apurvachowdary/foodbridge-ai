
function FoodDonationBackground() {
  return (
    <div className="food-video-background">
      <video
        autoPlay
        muted
        loop
        playsInline
      >
        <source
          src="/food-donation.mp4"
          type="video/mp4"
        />
      </video>

      <div className="food-video-overlay"></div>
    </div>
  );
}

export default FoodDonationBackground;
