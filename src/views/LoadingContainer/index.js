import React from "react";

const LoadingContainer = () => {
  return (
    <div className="text-center">
      <div className="custom_loading_suspense">
        <div className="loader-container">
          {/* 2. Sử dụng biến logoImg vào src */}
          <img src="/eZlog-Logo.png" alt="Logo" className="loading-logo" />
          <div className="loader-loading"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingContainer;
