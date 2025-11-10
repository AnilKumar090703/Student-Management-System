"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"

type StudentEntry = {
  sno: number
  htNo: string
  name: string
}

const FOURTH_YEAR: StudentEntry[] = [
  { sno: 1, htNo: "22911A6601", name: "ALUGANI SAI SUJITH" },
  { sno: 2, htNo: "22911A6602", name: "ALUGARI AVINASH REDDY" },
  { sno: 3, htNo: "22911A6603", name: "ANDHE DIVYA SREE" },
  { sno: 4, htNo: "22911A6604", name: "ANUSHKA SAHOO" },
  { sno: 5, htNo: "22911A6605", name: "ARRURI KEERTHI SREE" },
  { sno: 6, htNo: "22911A6606", name: "BALAPURAM SANNITH RAJ" },
  { sno: 7, htNo: "22911A6607", name: "BANDI PURUSHOTHAM" },
  { sno: 8, htNo: "22911A6608", name: "BASPALLY TEJASREE" },
  { sno: 9, htNo: "22911A6609", name: "CHETLAPALLI MANOGNA" },
  { sno: 10, htNo: "22911A6610", name: "CHITTRI SAGAR RAO" },
  { sno: 11, htNo: "22911A6611", name: "DUDYALA VAISHNAVI" },
  { sno: 12, htNo: "22911A6612", name: "GADDAM SRINIVAS" },
  { sno: 13, htNo: "22911A6613", name: "GAJULA HARI CHANDAN" },
  { sno: 14, htNo: "22911A6614", name: "GANDIKOTA PRIYANKA" },
  { sno: 15, htNo: "22911A6615", name: "GANDLA SRIVIDHYA" },
  { sno: 16, htNo: "22911A6616", name: "GOTURI MOUNIKA" },
  { sno: 17, htNo: "22911A6617", name: "JENSEN JOSEPH" },
  { sno: 18, htNo: "22911A6618", name: "K NAVEEN" },
  { sno: 19, htNo: "22911A6619", name: "KALLAKURI ADITYA" },
  { sno: 20, htNo: "22911A6620", name: "KANDIKATLA TEJA VARDHAN" },
  { sno: 21, htNo: "22911A6621", name: "KANDIKONDA MANIDEEP GOUD" },
  { sno: 22, htNo: "22911A6622", name: "KANDURI KRISHNA" },
  { sno: 23, htNo: "22911A6623", name: "KANNAREDDY SHIVAKUMAR REDDY" },
  { sno: 24, htNo: "22911A6624", name: "KARNAM ASHWIN KUMAR" },
  { sno: 25, htNo: "22911A6625", name: "KOLA JITHENDHAR REDDY" },
  { sno: 26, htNo: "22911A6626", name: "KOLLABATHULA SATHVIKA" },
  { sno: 27, htNo: "22911A6627", name: "KONDAVENI KAVERI" },
  { sno: 28, htNo: "22911A6628", name: "KULLAPAREDDY HEMA SREE" },
  { sno: 29, htNo: "22911A6629", name: "KUPPE KARUNYA GOUD" },
  { sno: 30, htNo: "22911A6630", name: "MALOTHU SATHYANANDINI" },
  { sno: 31, htNo: "22911A6631", name: "MATTA CHETANKUMAR GOUD" },
  { sno: 32, htNo: "22911A6632", name: "MATTA LAXMI SAI SREE" },
  { sno: 33, htNo: "22911A6634", name: "MOHAMMED AZHARUDDIN" },
  { sno: 34, htNo: "22911A6635", name: "MOHAMMED EHSANULLAH ARJUMAND" },
  { sno: 35, htNo: "22911A6636", name: "MOHAMMED HAROON AYAN ALI" },
  { sno: 36, htNo: "22911A6637", name: "MOHAMMED MUZAMMIL" },
  { sno: 37, htNo: "22911A6638", name: "MOLGARA RAVI" },
  { sno: 38, htNo: "22911A6639", name: "MULA SRIVANI" },
  { sno: 39, htNo: "22911A6640", name: "MULGI VEERESH" },
  { sno: 40, htNo: "22911A6641", name: "NENAVATH ASHOK" },
  { sno: 41, htNo: "22911A6642", name: "NIDUGURTHI DINESH KUMAR" },
  { sno: 42, htNo: "22911A6643", name: "NYALAKANTI SIDDHARTH" },
  { sno: 43, htNo: "22911A6644", name: "PANDRI RITHIKA" },
  { sno: 44, htNo: "22911A6645", name: "PODICHETI LAKSHMI KAMAL" },
  { sno: 45, htNo: "22911A6646", name: "POLICEPATEL PARTHA SARATHI REDDY" },
  { sno: 46, htNo: "22911A6647", name: "PYLA UDAY KIRAN" },
  { sno: 47, htNo: "22911A6648", name: "RAGULA SHIVAPRASAD" },
  { sno: 48, htNo: "22911A6649", name: "RANGAROUTHU BALAVEERA VENKATA ADITYA" },
  { sno: 49, htNo: "22911A6650", name: "RATHNA JAYANTH" },
  { sno: 50, htNo: "22911A6651", name: "ROUTHU RAVI CHANDRA" },
  { sno: 51, htNo: "22911A6652", name: "SANGA NISHIKANTH" },
  { sno: 52, htNo: "22911A6653", name: "SHUBHAM JAUKE" },
  { sno: 53, htNo: "22911A6654", name: "SRIPATHI AKSHAY" },
  { sno: 54, htNo: "22911A6655", name: "SYKAM SRI MADHAV" },
  { sno: 55, htNo: "22911A6656", name: "T KAVYA PRIYA SRI" },
  { sno: 56, htNo: "22911A6657", name: "TALARI VARSHINI" },
  { sno: 57, htNo: "22911A6658", name: "TEJAVATH UMESH CHANDRA" },
  { sno: 58, htNo: "22911A6659", name: "THALUGULA BHARATH" },
  { sno: 59, htNo: "22911A6660", name: "TUSHAR WELEKAR" },
  { sno: 60, htNo: "22911A6661", name: "VENKATA NAGA SRIGUNA BHASURU" },
  { sno: 61, htNo: "22911A6662", name: "YEDEDLASUKKAPOORI JAYAKRISHNA" },
  { sno: 62, htNo: "22911A6663", name: "JENNU HIMACHARAN" },
  { sno: 63, htNo: "22911A6664", name: "MOLUGU ANUDEEP" },
  { sno: 64, htNo: "23915A6601", name: "BATTU KALYANI" },
  { sno: 65, htNo: "23915A6602", name: "CHARLAPALLY JOHN ABRAHAM" },
  { sno: 66, htNo: "23915A6603", name: "GADDAM SWARAJ" },
  { sno: 67, htNo: "23915A6604", name: "KOTHAGADI AISHWARYA" },
  { sno: 68, htNo: "23915A6605", name: "M GOVIND MUKHIYA" },
  { sno: 69, htNo: "23915A6606", name: "PEDDABAYI ANIL KUMAR" },
]

const YEARS: Record<number, StudentEntry[]> = {
  1: [],
  2: [],
  3: [],
  4: FOURTH_YEAR,
}

export default function StudentsShowcase() {
  const [year, setYear] = useState<number>(4)

  const students = YEARS[year] || []

  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle>Students Showcase</CardTitle>
        <CardDescription>Choose an academic year to view students</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3 mb-4">
          {[1, 2, 3, 4].map((y) => (
            <Button
              key={y}
              variant={y === year ? undefined : "ghost"}
              onClick={() => setYear(y)}
            >
              {y === 1 ? "I Year" : y === 2 ? "II Year" : y === 3 ? "III Year" : "IV Year"}
            </Button>
          ))}
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>S.No</TableHead>
              <TableHead>HT. No.</TableHead>
              <TableHead>Name</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground py-6">
                  No students found for this year.
                </TableCell>
              </TableRow>
            )}
            {students.map((s) => (
              <TableRow key={s.sno}>
                <TableCell>{s.sno}</TableCell>
                <TableCell>{s.htNo}</TableCell>
                <TableCell>{s.name}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
