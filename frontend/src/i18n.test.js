import { getLanguage, setLanguage, t } from "@/i18n";
import arabic from "@/i18n/ar.json";
import english from "@/i18n/en.json";

function catalogKeys(catalog, prefix = "") {
  return Object.entries(catalog).flatMap(([key, value]) =>
    value && typeof value === "object"
      ? catalogKeys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe("frontend localization", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = "";
    document.documentElement.dir = "";
  });

  test("defaults to Arabic and returns Arabic catalog phrases", () => {
    expect(getLanguage()).toBe("ar");
    expect(t("الصفوف")).toBe("الصفوف");
  });

  test("persists English and sets the document language and direction", () => {
    expect(setLanguage("en")).toBe("en");

    expect(localStorage.getItem("abnaa-language")).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(t("الصفوف")).toBe("Classes");
    expect(t("لا توجد نتائج.")).toBe("No results.");
  });

  test("interpolates the selected item count in both languages", () => {
    setLanguage("ar");
    expect(t("general.selectedCount", { count: 2 })).toBe("2 محدد");

    setLanguage("en");
    expect(t("general.selectedCount", { count: 2 })).toBe("2 selected");
  });

  test("interpolates dashboard path statistics in both languages", () => {
    setLanguage("ar");
    expect(t("reports.studentsInPath", { 0: "المسار الأول" })).toBe(
      "طلاب المسار: المسار الأول",
    );
    expect(t("reports.withdrawnFromPath", { 0: "المسار الأول" })).toBe(
      "المنسحبون من المسار: المسار الأول",
    );

    setLanguage("en");
    expect(t("reports.studentsInPath", { 0: "Path One" })).toBe(
      "Students by path: Path One",
    );
    expect(t("reports.withdrawnFromPath", { 0: "Path One" })).toBe(
      "Withdrawn from path: Path One",
    );
  });

  test("translates export headers in the selected system language", () => {
    setLanguage("en");
    expect(t("students.exportColumns.fullName")).toBe("Full name");
    expect(t("classes.section")).toBe("Section");
    expect(t("payments.feeType")).toBe("Fee type");
    expect(t("teachers.exportColumns.idNumber")).toBe("ID number");

    setLanguage("ar");
    expect(t("students.exportColumns.fullName")).toBe("الاسم الكامل");
    expect(t("classes.section")).toBe("الشعبة");
    expect(t("payments.feeType")).toBe("نوع الرسوم");
    expect(t("teachers.exportColumns.idNumber")).toBe("رقم الهوية");
  });

  test("does not translate unknown or user-provided text", () => {
    setLanguage("en");
    expect(t("اسم طالب غير معروف")).toBe("اسم طالب غير معروف");
  });

  test("keeps the Arabic and English catalog structures in sync", () => {
    expect(catalogKeys(english).sort()).toEqual(catalogKeys(arabic).sort());
  });

  test("translates parent access, confirmations, and multiline copy", () => {
    setLanguage("en");
    expect(t("بوابة ولي الأمر")).toBe("Parent portal");
    expect(t("استبدال الوثيقة")).toBe("Replace document");
    expect(t("جاري\n          التحميل...")).toBe("Loading...");
    expect(t("تحديد {{0}}", { 0: "Ali" })).toBe("Select Ali");
    expect(t("controls.close")).toBe("Close");
  });
});
