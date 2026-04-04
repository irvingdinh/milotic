import { Container } from "@/components/container.tsx";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/components/page-metadata-provider.tsx";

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
