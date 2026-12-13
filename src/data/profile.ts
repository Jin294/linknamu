export type LinkItem = {
  id: string;
  title: string;
  url: string;
};

export type Profile = {
  name: string;
  bio: string;
  imageUrl: string;
  links: LinkItem[];
};

// 프로필과 링크 목록은 여기서 수정하세요.
export const profile: Profile = {
  name: "김개발",
  bio: "엔지니어 | 요즘에는 AI 에 관심이 많아요",
  imageUrl: "https://placehold.co/150x150/orange/white",
  links: [
    { id: "github", title: "GitHub", url: "https://github.com/jin294" },
    { id: "blog", title: "블로그", url: "https://ljinho1001.tistory.com" },
    { id: "linkedin", title: "LinkedIn", url: "https://www.linkedin.com/in/ljinho1001/" },
  ],
};
