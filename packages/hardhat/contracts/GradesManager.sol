// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.19;

/// @title GradesManager -- управление оценками + [B] смена преподавателя
contract GradesManager {
    address public teacher;                     // деплойер = преподаватель
    mapping(address => uint8) private grades;   // оценки 0..100

    event GradeSet(address indexed by, address indexed student, uint8 grade);
    // [B] новое событие для аудита смены преподавателя
    event TeacherUpdated(address indexed oldTeacher, address indexed newTeacher);

    modifier onlyTeacher() {
        require(msg.sender == teacher, "Only teacher");
        _;
    }

    constructor() {
        teacher = msg.sender;
    }

    // ---------- READ ----------
    function getMyGrade() external view returns (uint8) {
        return grades[msg.sender];
    }

    function getGrade(address student) external view returns (uint8) {
        return grades[student];
    }

    // ---------- WRITE ----------
    function setGrade(address student, uint8 grade) external onlyTeacher {
        require(student != address(0), "Bad student");
        require(grade <= 100, "Grade out of range");
        grades[student] = grade;
        emit GradeSet(msg.sender, student, grade);
    }

    // ---------- [B] Смена преподавателя ----------
    function updateTeacher(address newTeacher) external onlyTeacher {
        require(newTeacher != address(0), "Bad teacher");
        require(newTeacher != teacher, "Already teacher");
        address oldTeacher = teacher;
        teacher = newTeacher;
        emit TeacherUpdated(oldTeacher, newTeacher);
    }
}