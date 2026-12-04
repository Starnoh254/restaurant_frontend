/**
 * The design-system barrel. Import every UI primitive from here:
 *   import { Button, Card, FormField, Input } from "@/components/ui";
 *
 * Rule: if a piece of UI is needed in two features, it belongs in components/ui (generic) or
 * components/data (generic + data-aware), never copied. See docs/design-system.md.
 */
export * from "./alert";
export * from "./badge";
export * from "./button";
export * from "./card";
export * from "./checkbox";
export * from "./confirm-dialog";
export * from "./dialog";
export * from "./empty-state";
export * from "./form-field";
export * from "./help-button";
export * from "./input";
export * from "./page-header";
export * from "./pagination";
export * from "./select";
export * from "./skeleton";
export * from "./spinner";
export * from "./table";
export * from "./toast";
export * from "./tour";
