import React from "react";
import styled from "styled-components";

const FileButton = ({ onFileSelect }) => {
  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <StyledWrapper>
      <label className="open-file">
        <input type="file" onChange={handleChange} style={{ display: "none" }} />
        <span className="file-wrapper">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 71 67">
            <path
              strokeWidth={5}
              stroke="black"
              d="M41.7322 11.7678L42.4645 12.5H43.5H68.5V64.5H2.5V2.5H32.4645L41.7322 11.7678Z"
            />
          </svg>
          <span className="file-front" />
        </span>
        Open file
      </label>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .open-file {
    background-color: #fff;
    width: 140px;
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    border: 1px solid #d9d9d9;
    font-size: 15px;
    cursor: pointer;
    transition: all 0.3s;
    border-radius: 10px;
  }
  .file-wrapper {
    width: 15px;
    height: auto;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    position: relative;
  }
  .file-wrapper svg {
    width: 100%;
  }
  .file-front {
    position: absolute;
    width: 100%;
    height: 70%;
    border: 2px solid #000;
    border-bottom: 1px solid #000;
    transform: skewX(-40deg);
    transform-origin: bottom right;
    background-color: #fff;
    transition: all 0.5s;
    bottom: 0;
  }
  .open-file:hover .file-front {
    height: 50%;
    transform-origin: bottom right;
    transform: skewX(-55deg);
  }
  .open-file:hover {
    box-shadow: 0px 10px 10px rgba(0, 0, 0, 0.048);
  }
`;

export default FileButton;
