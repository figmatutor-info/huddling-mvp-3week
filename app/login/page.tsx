import { Suspense } from "react";
import { Loading, Page, PageHeader } from "@/app/_components/ui";
import { LoginForm } from "./login-form";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Page>
      <PageHeader title="운영자 로그인" description="이메일을 넣으면 로그인 링크를 메일로 보내 드려요." />
      <Suspense fallback={<Loading />}>
        <LoginFormWithError searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}

async function LoginFormWithError({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { error } = await searchParams;
  return <LoginForm linkError={error === "link"} />;
}
