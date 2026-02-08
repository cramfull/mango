type SocialType = "KAKAO" | "NAVER" | "GOOGLE";

export interface SocialInfoType {
  name: string;
  email: string;
  phoneNumber: string;
  socialProvider: SocialType;
  socialId: string;
}
