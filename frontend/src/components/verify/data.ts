import type { LucideIcon } from "lucide-react";
import {
  IdCard, GraduationCap, FileText, Award, Users2, Landmark, ReceiptText, Briefcase, Building2, Store,
  Banknote, Zap, Camera, MapPin, Wheat, Truck, ShoppingBag, Wallet, Star, Package, FileSpreadsheet, FileBadge,
} from "lucide-react";

export type VerifItem = {
  id: string;
  label: string;
  Icon: LucideIcon;
  priority: "primary" | "alternative" | "optional";
};

export const CATEGORY_ITEMS: Record<string, VerifItem[]> = {
  student: [
    { id: "aadhaar", label: "Aadhaar", Icon: IdCard, priority: "primary" },
    { id: "college-id", label: "College ID", Icon: GraduationCap, priority: "primary" },
    { id: "digilocker-academic", label: "DigiLocker Academic Record", Icon: FileBadge, priority: "primary" },
    { id: "pan", label: "PAN", Icon: FileText, priority: "optional" },
    { id: "bonafide", label: "Bonafide Certificate", Icon: FileText, priority: "alternative" },
    { id: "scholarship", label: "Scholarship Letter", Icon: Award, priority: "alternative" },
    { id: "internship", label: "Internship Letter", Icon: Briefcase, priority: "alternative" },
    { id: "parent-consent", label: "Parent Consent", Icon: Users2, priority: "alternative" },
  ],
  employee: [
    { id: "aadhaar", label: "Aadhaar", Icon: IdCard, priority: "primary" },
    { id: "pan", label: "PAN", Icon: FileText, priority: "primary" },
    { id: "salary-account", label: "Salary Account", Icon: Landmark, priority: "primary" },
    { id: "salary-slip", label: "Salary Slip", Icon: ReceiptText, priority: "alternative" },
    { id: "offer-letter", label: "Offer Letter", Icon: FileText, priority: "alternative" },
    { id: "employee-id", label: "Employment ID", Icon: FileBadge, priority: "alternative" },
    { id: "pf-statement", label: "PF Statement", Icon: FileSpreadsheet, priority: "alternative" },
  ],
  "self-employed": [
    { id: "pan", label: "PAN", Icon: FileText, priority: "primary" },
    { id: "bank-statement", label: "Bank Statement", Icon: Landmark, priority: "primary" },
    { id: "invoices", label: "Invoices", Icon: ReceiptText, priority: "alternative" },
    { id: "business-photos", label: "Business Photos", Icon: Camera, priority: "alternative" },
    { id: "upi-txns", label: "UPI Transactions", Icon: Wallet, priority: "alternative" },
    { id: "vendor-payments", label: "Vendor Payments", Icon: Package, priority: "alternative" },
  ],
  "gig-worker": [
    { id: "aadhaar", label: "Aadhaar", Icon: IdCard, priority: "primary" },
    { id: "bank-account", label: "Bank Account", Icon: Landmark, priority: "primary" },
    { id: "upi", label: "UPI", Icon: Wallet, priority: "primary" },
    { id: "platform-id", label: "Platform ID", Icon: FileBadge, priority: "alternative" },
    { id: "driver-rating", label: "Driver Rating", Icon: Star, priority: "alternative" },
    { id: "weekly-earnings", label: "Weekly Earnings", Icon: Banknote, priority: "alternative" },
    { id: "orders", label: "Completed Orders", Icon: Package, priority: "alternative" },
  ],
  "street-vendor": [
    { id: "aadhaar", label: "Aadhaar", Icon: IdCard, priority: "primary" },
    { id: "bank-account", label: "Bank Account", Icon: Landmark, priority: "primary" },
    { id: "upi-qr", label: "UPI QR", Icon: Wallet, priority: "primary" },
    { id: "vendor-cert", label: "Vendor Certificate", Icon: FileBadge, priority: "alternative" },
    { id: "shop-photo", label: "Shop Photo", Icon: Camera, priority: "alternative" },
    { id: "electricity", label: "Electricity Bill", Icon: Zap, priority: "alternative" },
    { id: "geo", label: "Geo Location", Icon: MapPin, priority: "alternative" },
    { id: "market-assoc", label: "Market Association", Icon: Store, priority: "alternative" },
  ],
  farmer: [
    { id: "aadhaar", label: "Aadhaar", Icon: IdCard, priority: "primary" },
    { id: "bank", label: "Bank", Icon: Landmark, priority: "primary" },
    { id: "land-record", label: "Land Record", Icon: FileSpreadsheet, priority: "alternative" },
    { id: "farmer-id", label: "Farmer ID", Icon: FileBadge, priority: "alternative" },
    { id: "crop", label: "Crop Details", Icon: Wheat, priority: "alternative" },
    { id: "geo-verify", label: "Geo Verification", Icon: MapPin, priority: "alternative" },
    { id: "pm-kisan", label: "PM-Kisan Proof", Icon: Award, priority: "alternative" },
  ],
  msme: [
    { id: "gst", label: "GST", Icon: FileText, priority: "primary" },
    { id: "pan", label: "PAN", Icon: FileText, priority: "primary" },
    { id: "current-account", label: "Current Account", Icon: Landmark, priority: "primary" },
    { id: "udyam", label: "Udyam Registration", Icon: FileBadge, priority: "alternative" },
    { id: "invoices", label: "Invoices", Icon: ReceiptText, priority: "alternative" },
    { id: "purchase-orders", label: "Purchase Orders", Icon: Truck, priority: "alternative" },
    { id: "business-photos", label: "Business Photos", Icon: Camera, priority: "alternative" },
  ],
  freelancer: [
    { id: "pan", label: "PAN", Icon: FileText, priority: "primary" },
    { id: "bank-statement", label: "Bank Statement", Icon: Landmark, priority: "primary" },
    { id: "invoices", label: "Client Invoices", Icon: ReceiptText, priority: "alternative" },
    { id: "upi-txns", label: "UPI Transactions", Icon: Wallet, priority: "alternative" },
    { id: "portfolio", label: "Portfolio Links", Icon: FileText, priority: "alternative" },
  ],
  "women-entrepreneur": [
    { id: "aadhaar", label: "Aadhaar", Icon: IdCard, priority: "primary" },
    { id: "udyam", label: "Udyam Registration", Icon: FileBadge, priority: "primary" },
    { id: "bank", label: "Bank Account", Icon: Landmark, priority: "primary" },
    { id: "shg", label: "SHG Membership", Icon: Users2, priority: "alternative" },
    { id: "invoices", label: "Invoices", Icon: ReceiptText, priority: "alternative" },
    { id: "shop-photo", label: "Business Photos", Icon: Camera, priority: "alternative" },
  ],
};

export const CATEGORY_LABEL: Record<string, string> = {
  student: "Student",
  employee: "Employee",
  "self-employed": "Self Employed",
  "gig-worker": "Gig Worker",
  "street-vendor": "Street Vendor",
  farmer: "Farmer",
  msme: "MSME",
  freelancer: "Freelancer",
  "women-entrepreneur": "Women Entrepreneur",
};

export const VERIFY_STEPS = [
  { id: "welcome", label: "Welcome" },
  { id: "documents", label: "Documents" },
  { id: "consent", label: "Consent" },
  { id: "identity", label: "Identity" },
  { id: "face", label: "Face" },
  { id: "geo", label: "Location" },
  { id: "digilocker", label: "DigiLocker" },
  { id: "bank", label: "Bank" },
  { id: "alt-data", label: "Alt Data" },
  { id: "ocr", label: "Upload" },
  { id: "progress", label: "Progress" },
  { id: "summary", label: "Summary" },
] as const;

export type VerifyStepId = typeof VERIFY_STEPS[number]["id"];
