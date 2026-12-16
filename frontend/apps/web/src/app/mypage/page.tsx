import { MyInfoScreen } from "@/widgets/profile";
import { requireAuthSessionForServerComponent } from "@/shared/api/auth/server-auth-session";
import { ROUTES } from "@/shared/config/routes";

export default async function MyPage() {
  const session = await requireAuthSessionForServerComponent(ROUTES.mypage);

  return <MyInfoScreen user={session.user} />;
}
