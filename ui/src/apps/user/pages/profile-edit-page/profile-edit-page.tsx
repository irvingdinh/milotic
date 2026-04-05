import { Container } from "@/apps/core/components/container.tsx";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider.tsx";

const breadcrumbs = [{ label: "Profile" }];

export const ProfileEditPage = () => {
  usePageTitle("Profile");
  usePageBreadcrumb(breadcrumbs);

  return (
    <Container>
      <p>Hello, world!</p>
    </Container>
  );
};
