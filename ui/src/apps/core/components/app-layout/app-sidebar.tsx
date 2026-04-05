import {
  BookOpen02Icon,
  Clock01Icon,
  ColorsIcon,
  CommandIcon,
  DiceIcon,
  EditIcon,
  EnergyIcon,
  FileDiffIcon,
  FileImageIcon,
  FingerPrintIcon,
  Image02Icon,
  Key01Icon,
  LanguageSquareIcon,
  Link04Icon,
  MessageSearch01Icon,
  News01Icon,
  Note01Icon,
  PenTool01Icon,
  QrCodeIcon,
  QuillWrite01Icon,
  SearchAreaIcon,
  SourceCodeIcon,
  TextAlignJustifyLeftIcon,
  TextCheckIcon,
  TimeScheduleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "react-router";

import { AppSidebarFooter } from "@/apps/core/components/app-layout/app-sidebar-footer.tsx";
import { AppSidebarHeader } from "@/apps/core/components/app-layout/app-sidebar-header.tsx";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar.tsx";

export const AppSidebar = () => {
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <AppSidebarHeader />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/pastes">
                  <HugeiconsIcon icon={Note01Icon} className="size-4" />
                  Pastes
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/urls">
                  <HugeiconsIcon icon={Link04Icon} className="size-4" />
                  URLs
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/feeds">
                  <HugeiconsIcon icon={News01Icon} className="size-4" />
                  Feed
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>AI</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/ai/ask">
                  <HugeiconsIcon
                    icon={MessageSearch01Icon}
                    className="size-4"
                  />
                  Quick Ask
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/ai/improve-writing">
                  <HugeiconsIcon icon={EditIcon} className="size-4" />
                  Improve Writing
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/ai/grammar-check">
                  <HugeiconsIcon icon={TextCheckIcon} className="size-4" />
                  Grammar Check
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/ai/translate">
                  <HugeiconsIcon icon={LanguageSquareIcon} className="size-4" />
                  Translation
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/ai/synonym-acronym">
                  <HugeiconsIcon icon={BookOpen02Icon} className="size-4" />
                  Synonym / Acronym
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/ai/commands">
                  <HugeiconsIcon icon={CommandIcon} className="size-4" />
                  My Commands
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/json">
                  <HugeiconsIcon icon={SourceCodeIcon} className="size-4" />
                  JSON Formatter
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/base64">
                  <HugeiconsIcon icon={EnergyIcon} className="size-4" />
                  Base64
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/epoch">
                  <HugeiconsIcon icon={Clock01Icon} className="size-4" />
                  Epoch Converter
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/jwt">
                  <HugeiconsIcon icon={Key01Icon} className="size-4" />
                  JWT Decoder
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/uuid">
                  <HugeiconsIcon icon={DiceIcon} className="size-4" />
                  UUID / ULID
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/diff">
                  <HugeiconsIcon icon={FileDiffIcon} className="size-4" />
                  Diff
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/hash">
                  <HugeiconsIcon icon={FingerPrintIcon} className="size-4" />
                  Hash Generator
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/regex">
                  <HugeiconsIcon icon={SearchAreaIcon} className="size-4" />
                  Regex Tester
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/qr">
                  <HugeiconsIcon icon={QrCodeIcon} className="size-4" />
                  QR Code
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/cron">
                  <HugeiconsIcon icon={TimeScheduleIcon} className="size-4" />
                  Cron Builder
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/color">
                  <HugeiconsIcon icon={ColorsIcon} className="size-4" />
                  Color Converter
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/markdown">
                  <HugeiconsIcon icon={QuillWrite01Icon} className="size-4" />
                  Markdown Preview
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/lorem">
                  <HugeiconsIcon
                    icon={TextAlignJustifyLeftIcon}
                    className="size-4"
                  />
                  Lorem Ipsum
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/image">
                  <HugeiconsIcon icon={FileImageIcon} className="size-4" />
                  Image Compressor
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/svg">
                  <HugeiconsIcon icon={PenTool01Icon} className="size-4" />
                  SVG Previewer
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/app/tools/placeholder">
                  <HugeiconsIcon icon={Image02Icon} className="size-4" />
                  Placeholder Image
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />

      <SidebarFooter>
        <AppSidebarFooter />
      </SidebarFooter>
    </Sidebar>
  );
};
