import { useDaumPostcodePopup } from "react-daum-postcode";
import Button from "../buttons/Button";

interface InputAddressProps {
  zonecode: string; // 우편번호
  address: string; // 기본 주소
  addressType: "R" | "J"; // R: 도로명, J: 지번
  bname: string; // 법정동
  buildingName: string; // 건물명
}

interface DaumPostcodeProps {
  handleFullAdress: (fullAdress: string) => void;
  handleZonecode: (zonecode: string) => void;
}

const DaumPostcodePopup = ({
  handleFullAdress,
  handleZonecode,
}: DaumPostcodeProps) => {
  // 우편번호 검색 api
  const scriptUrl =
    "//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
  const open = useDaumPostcodePopup(scriptUrl);

  const handleComplete = (data: InputAddressProps) => {
    let fullAddress = data.address;
    let extraAddress = "";

    if (data.addressType === "R") {
      if (data.bname !== "") {
        extraAddress += data.bname;
      }
      if (data.buildingName !== "") {
        extraAddress +=
          extraAddress !== "" ? `, ${data.buildingName}` : data.buildingName;
      }
      fullAddress += extraAddress !== "" ? ` (${extraAddress})` : "";
    }

    handleFullAdress(fullAddress);
    handleZonecode(data.zonecode);
  };

  const handleClick = () => {
    open({ onComplete: handleComplete });
  };

  return (
    <Button className="flex-1/4" onClick={handleClick}>
      Open
    </Button>
  );
};

export default DaumPostcodePopup;
