import React, { StrictMode } from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import api from "@/lib/api";
import { downloadCsv } from "@/lib/csv";
import { setLanguage } from "@/i18n";
import { useStudentsList } from "@/hooks/useStudentsList";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let mockSearchParams = new URLSearchParams();

jest.mock("@/lib/api", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));
jest.mock("@/lib/csv", () => ({
  ...jest.requireActual("@/lib/csv"),
  downloadCsv: jest.fn(),
}));
jest.mock("@/lib/auth", () => ({
  useAuth: () => ({ has: () => true }),
}));
jest.mock("@/hooks/useClasses", () => ({
  useClasses: () => ({ classes: [] }),
}));
jest.mock("react-router-dom", () => ({
  useLocation: () => ({ key: "test-entry" }),
  useNavigate: () => jest.fn(),
  useSearchParams: () => [mockSearchParams],
}), { virtual: true });

function ListHarness() {
  window.studentListState = useStudentsList();
  return null;
}

describe("student list pagination persistence", () => {
  let container;
  let root;

  beforeEach(() => {
    mockSearchParams = new URLSearchParams();
    window.localStorage.clear();
    setLanguage("ar");
    window.sessionStorage.clear();
    window.sessionStorage.setItem("students-list-page", JSON.stringify(4));
    api.post.mockReset();
    downloadCsv.mockReset();
    api.get.mockImplementation((path, config) => {
      if (path === "/registration-paths")
        return Promise.resolve({ data: { paths: [] } });
      return Promise.resolve({
        data: {
          data: [],
          summary: {},
          pagination: {
            page: config.params.page,
            limit: config.params.limit,
            total: 100,
            totalPages: 5,
          },
        },
      });
    });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    delete window.studentListState;
    jest.clearAllMocks();
  });

  it("restores the saved page in StrictMode and after navigating away", async () => {
    await act(async () => {
      root.render(
        <StrictMode>
          <ListHarness />
        </StrictMode>,
      );
    });

    expect(api.get).toHaveBeenCalledWith(
      "/students",
      expect.objectContaining({
        params: expect.objectContaining({ page: 4 }),
      }),
    );
    expect(window.studentListState.studentTemplate).toEqual([
      "fullName",
      "gender",
      "birthdate",
      "birthPlace",
      "registrationPath",
      "finalRegistrationPath",
      "previousClass",
      "newClass",
      "currentClassId",
      "status",
      "dropped",
      "busNo",
      "currentAddress",
      "sector",
      "block",
      "minutes",
      "floor",
      "apartment",
      "orphan",
      "orphanOf",
      "orphanDocType",
      "fatherName",
      "fatherDeceased",
      "fatherPhone",
      "fatherAddress",
      "fatherProfession",
      "fatherWhatsapp",
      "fatherTelegram",
      "motherName",
      "motherDeceased",
      "motherPhone",
      "motherAddress",
      "motherProfession",
      "motherWhatsapp",
      "motherTelegram",
      "whatsappGroupPhone",
      "emergencyName",
      "emergencyRelation",
      "emergencyPhone",
      "chronicDisease",
      "chronicDiseaseDetails",
      "permanentHabits",
      "permanentHabitsDetails",
      "academicYear",
      "academicFee",
      "academicPaid",
      "generalDiscountPercentage",
      "siblingsStaffDiscountPercentage",
      "generalDiscountName",
      "siblingsStaffDiscountName",
      "booksFee",
      "booksPaid",
      "busFee",
      "busPaid",
      "busRegistered",
      "outfitFee",
      "serial",
      "classSerial",
      "classSection",
      "serial2",
      "department",
      "generalRegNumber",
      "ministerialNumber",
      "fatherFirstName",
      "familyName",
      "secondName",
      "tripleName",
      "motherTripleName",
      "grandfatherName",
      "ageYears",
      "nationality",
      "familyStatus",
      "primaryLanguage",
      "distinctiveMarks",
      "bloodType",
      "familySize",
      "siblingsInSchool",
      "livesWith",
      "housingGovernorate",
      "housingRegion",
      "housingDistrict",
      "housingTown",
      "recordNumber",
      "housingType",
      "housingOwnership",
      "fatherMaritalStatus",
      "fatherSpecialty",
      "motherMaritalStatus",
      "motherSpecialty",
      "originalGovernorate",
      "registrationAmana",
      "registrationPlace",
      "registrationNumber",
      "enrollmentDate",
      "enrollmentClass",
      "branch",
      "class2",
      "height",
      "width",
      "footSize",
      "uniformSize",
      "weight",
      "staffChildren",
    ]);
    expect(new Set(window.studentListState.studentTemplate).size).toBe(
      window.studentListState.studentTemplate.length,
    );

    await act(async () => {
      await window.studentListState.load(3);
    });
    expect(window.sessionStorage.getItem("students-list-page")).toBe("3");

    await act(async () => root.unmount());
    root = createRoot(container);
    api.get.mockClear();

    await act(async () => {
      root.render(
        <StrictMode>
          <ListHarness />
        </StrictMode>,
      );
    });

    expect(api.get).toHaveBeenCalledWith(
      "/students",
      expect.objectContaining({
        params: expect.objectContaining({ page: 3 }),
      }),
    );
  });

  it("sorts the full student result set and starts sorting from the first page", async () => {
    await act(async () => {
      root.render(<ListHarness />);
    });

    await act(async () => {
      window.studentListState.sortStudents("name");
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/students",
      expect.objectContaining({
        params: expect.objectContaining({
          page: 1,
          sortBy: "name",
          sortOrder: "asc",
        }),
      }),
    );

    await act(async () => {
      window.studentListState.sortStudents("name");
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/students",
      expect.objectContaining({
        params: expect.objectContaining({
          page: 1,
          sortBy: "name",
          sortOrder: "desc",
        }),
      }),
    );
  });

  it("applies semester payment filters to the student list request", async () => {
    await act(async () => root.render(<ListHarness />));

    await act(async () => {
      window.studentListState.setFilters({
        ...window.studentListState.filters,
        semesterPaymentSemester: "second",
        semesterPaymentStatus: "partial",
      });
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/students",
      expect.objectContaining({
        params: expect.objectContaining({
          semesterPaymentSemester: "second",
          semesterPaymentStatus: "partial",
        }),
      }),
    );
    expect(window.studentListState.exportColumns).toEqual(
      expect.arrayContaining([
        "firstSemesterAcademic",
        "secondSemesterAcademic",
      ]),
    );
  });

  it("exports the requested first rows and only the selected localized columns", async () => {
    await act(async () => {
      root.render(<ListHarness />);
    });
    api.get.mockClear();
    api.get.mockResolvedValue({
      data: { data: [{ student: { fullName: "Student", gender: "female" } }] },
    });
    setLanguage("en");

    let success;
    await act(async () => {
      success = await window.studentListState.exportStudents({
        columns: ["fullName", "gender"],
        limit: 50,
      });
    });

    expect(success).toBe(true);
    expect(api.get).toHaveBeenCalledWith("/students", {
      params: { page: 1, limit: 50 },
    });
    expect(downloadCsv).toHaveBeenCalledWith(
      "students.csv",
      [
        expect.objectContaining({ label: "Full name" }),
        expect.objectContaining({ label: "Gender" }),
      ],
      [{ student: { fullName: "Student", gender: "female" } }],
    );
  });

  it("applies comma-separated filters from dashboard links", async () => {
    mockSearchParams = new URLSearchParams(
      "filterSource=dashboard&registrationPath=%D8%AE%D8%A7%D8%B5%2C%D8%A7%D9%84%D9%82%D8%B1%D9%8A%D8%A9&finalRegistrationPath=%D8%A7%D9%84%D8%A7%D9%8A%D8%AA%D8%A7%D9%85&classId=class-a%2Cclass-b&status=inactive&gender=female",
    );

    await act(async () => {
      root.render(<ListHarness />);
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/students",
      expect.objectContaining({
        params: expect.objectContaining({
          registrationPath: "خاص,القرية",
          finalRegistrationPath: "الايتام",
          classId: "class-a,class-b",
          status: "inactive",
          gender: "female",
        }),
      }),
    );
    expect(window.studentListState.filters).toEqual(
      expect.objectContaining({
        registrationPath: ["خاص", "القرية"],
        finalRegistrationPath: ["الايتام"],
        classId: ["class-a", "class-b"],
        status: ["inactive"],
        gender: "female",
      }),
    );
  });

  it("keeps the saved page when returning to a filtered history entry", async () => {
    mockSearchParams = new URLSearchParams("gender=female");
    await act(async () => root.render(<ListHarness />));
    await act(async () => window.studentListState.load(3));
    await act(async () => root.render(null));
    api.get.mockClear();
    await act(async () => root.render(<ListHarness />));
    expect(api.get).toHaveBeenCalledWith("/students", {
      params: expect.objectContaining({ page: 3, gender: "female" }),
    });
  });

  it("tracks upload progress and switches to processing while the import runs", async () => {
    let resolveImport;
    let uploadConfig;
    api.post.mockImplementation((endpoint, _form, config) => {
      uploadConfig = config;
      return new Promise((resolve) => {
        resolveImport = resolve;
      });
    });

    await act(async () => {
      root.render(<ListHarness />);
    });

    let importPromise;
    await act(async () => {
      importPromise = window.studentListState.importStudents({
        target: {
          files: [new File(["student"], "students.csv")],
          value: "students.csv",
        },
      });
    });

    expect(api.post).toHaveBeenCalledWith(
      "/students/import",
      expect.any(FormData),
      expect.objectContaining({ onUploadProgress: expect.any(Function) }),
    );

    await act(async () => {
      uploadConfig.onUploadProgress({ loaded: 50, total: 100 });
    });
    expect(window.studentListState.importProgress).toEqual({
      stage: "uploading",
      percent: 50,
    });

    await act(async () => {
      uploadConfig.onUploadProgress({ loaded: 100, total: 100 });
    });
    expect(window.studentListState.importProgress).toEqual({
      stage: "processing",
      percent: null,
    });

    await act(async () => {
      resolveImport({ data: { created: 1 } });
      await importPromise;
    });
    expect(window.studentListState.importProgress).toBeNull();
  });
});
