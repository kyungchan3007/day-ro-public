import { getSavedPageData, requireSavedAuth } from "@/features/saved/server";
import { getSavedNoticeMessage } from "@/features/saved";
import { SavedListScreen } from "@/widgets/saved";
import { ROUTES } from "@/shared/config/routes";

interface SavedPageProps {
  searchParams?: Promise<{ notice?: string }>;
}

/**
 * 찜한 코스 목록 진입 라우트.
 * 초기 목록이 바로 필요하므로 서버에서 저장 코스 목록을 준비해 widget 으로 전달한다.
 * `notice` 코드(예: 이미 삭제된 코스)는 정해진 문구로만 바꿔 일회성 토스트로 띄운다.
 */
export default async function SavedPage({ searchParams }: SavedPageProps) {
  await requireSavedAuth(ROUTES.saved);
  const [pageData, params] = await Promise.all([getSavedPageData(), searchParams]);

  return <SavedListScreen {...pageData} noticeMessage={getSavedNoticeMessage(params?.notice)} />;
}
