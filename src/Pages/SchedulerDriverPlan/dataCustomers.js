import { SCHEDULER_COLOR_INPROGRESS, SCHEDULER_COLOR_LOST, SCHEDULER_COLOR_NEW } from 'const/common';

const DemoDataCustomers = {
  resources: [
    // {
    //   id: 'r0',
    //   name: 'Resource0',
    //   groupOnly: true
    // },
    // {
    //   id: 'r1',
    //   name: 'Resource1',
    //   parentId: 'r0'
    // },
    // {
    //   id: 'r2',
    //   name: 'Resource2',
    //   parentId: 'r3'
    // },
    // {
    //   id: 'r3',
    //   name: 'Resource3',
    //   parentId: 'r1'
    // },
    {
      id: 'r1',
      name: 'TTS'
    },
    {
      id: 'r2',
      name: 'XIN'
    },
    {
      id: 'r3',
      name: 'NH'
    },
    {
      id: 'r4',
      name: 'FOD'
    },
    {
      id: 'r5',
      name: 'ANY'
    },
    {
      id: 'r6',
      name: 'LOH'
    },
    {
      id: 'r7',
      name: 'TWS'
    },
    {
      id: 'r8',
      name: 'COH'
    },
    {
      id: 'r9',
      name: 'AL'
    },
    {
      id: 'r10',
      name: 'AU'
    },
    {
      id: 'r11',
      name: 'NSH'
    },
    {
      id: 'r12',
      name: 'NNV'
    },
    {
      id: 'r13',
      name: 'KM'
    },
    {
      id: 'total',
      name: 'Tổng hợp'
    }
  ],
  events: [
    {
      id: 1,
      start: '2020-12-16 ',
      end: '2020-12-17 ',
      resourceId: 'r1',
      title: '9/10',
      bgColor: SCHEDULER_COLOR_LOST
    },
    { id: 2, start: '2020-12-24 ', end: '2020-12-25 ', resourceId: 'r2', title: '0/10', bgColor: SCHEDULER_COLOR_NEW },
    { id: 3, start: '2020-12-23 ', end: '2020-12-24 ', resourceId: 'r3', title: '0/10', bgColor: SCHEDULER_COLOR_NEW },
    {
      id: 4,
      start: '2020-12-18 ',
      end: '2020-12-23 ',
      resourceId: 'r4',
      title: '4/10',
      bgColor: SCHEDULER_COLOR_INPROGRESS
    },
    {
      id: 5,
      start: '2020-12-18 ',
      end: '2020-12-25 ',
      resourceId: 'r1',
      title: '5/10',
      bgColor: SCHEDULER_COLOR_INPROGRESS
    }

    // {
    //   id: 1,
    //   start: '2020-12-18 09:30:00',
    //   end: '2020-12-19 23:30:00',
    //   resourceId: 'r1',
    //   title: '10/20',
    //   bgColor: '#D9D9D9',
    //   showPopover: true
    // },
    // {
    //   id: 2,
    //   start: '2020-12-18 12:30:00',
    //   end: '2020-12-26 23:30:00',
    //   resourceId: 'r2',
    //   title: 'I am not resizable',
    //   resizable: false
    // },
    // {
    //   id: 3,
    //   start: '2020-12-19 12:30:00',
    //   end: '2020-12-20 23:30:00',
    //   resourceId: 'r3',
    //   title: 'I am not movable',
    //   movable: true
    // },
    // {
    //   id: 4,
    //   start: '2020-12-19 14:30:00',
    //   end: '2020-12-20 23:30:00',
    //   resourceId: 'r4',
    //   title: 'I am not start-resizable',
    //   startResizable: false
    // },
    // {
    //   id: 5,
    //   start: '2020-12-19 15:30:00',
    //   end: '2020-12-20 23:30:00',
    //   resourceId: 'r5',
    //   title: 'I am not end-resizable',
    //   endResizable: false
    // },
    // {
    //   id: 6,
    //   start: '2020-12-19 15:35:00',
    //   end: '2020-12-19 23:30:00',
    //   resourceId: 'r6',
    //   title: 'I am normal'
    // },
    // {
    //   id: 7,
    //   start: '2020-12-19 15:40:00',
    //   end: '2020-12-20 23:30:00',
    //   resourceId: 'r7',
    //   title: 'I am exceptional',
    //   bgColor: '#FA9E95'
    // },
    // {
    //   id: 8,
    //   start: '2020-12-19 15:50:00',
    //   end: '2020-12-19 23:30:00',
    //   resourceId: 'r1',
    //   title: 'I am locked',
    //   movable: false,
    //   resizable: false,
    //   bgColor: 'red'
    // },
    // {
    //   id: 9,
    //   start: '2020-12-19 16:30:00',
    //   end: '2020-12-27 23:30:00',
    //   resourceId: 'r1',
    //   title: 'R1 has many tasks 1'
    // }
    // {
    //   id: 10,
    //   start: '2020-12-19 17:30:00',
    //   end: '2020-12-19 23:30:00',
    //   resourceId: 'r1',
    //   title: 'R1 has recurring tasks every week on Tuesday, Friday',
    //   rrule: 'FREQ=WEEKLY;DTSTART=20201219T013000Z;BYDAY=TU,FR',
    //   bgColor: '#f759ab'
    // },
    // {
    //   id: 11,
    //   start: '2020-12-19 18:30:00',
    //   end: '2020-12-20 23:30:00',
    //   resourceId: 'r1',
    //   title: 'R1 has many tasks 3'
    // },
    // {
    //   id: 12,
    //   start: '2020-12-20 18:30:00',
    //   end: '2020-12-20 23:30:00',
    //   resourceId: 'r1',
    //   title: 'R1 has many tasks 4'
    // },
    // {
    //   id: 13,
    //   start: '2020-12-21 18:30:00',
    //   end: '2020-12-24 23:30:00',
    //   resourceId: 'r1',
    //   title: 'R1 has many tasks 5'
    // },
    // {
    //   id: 14,
    //   start: '2020-12-23 18:30:00',
    //   end: '2020-12-27 23:30:00',
    //   resourceId: 'r1',
    //   title: 'R1 has many tasks 6'
    // }
  ],
  eventsForTaskView: [
    {
      id: 1,
      start: '2020-12-18 09:30:00',
      end: '2020-12-18 23:30:00',
      resourceId: 'r1',
      title: 'I am finished',
      bgColor: '#D9D9D9',
      groupId: 1,
      groupName: 'Task1'
    },
    {
      id: 2,
      start: '2020-12-18 12:30:00',
      end: '2020-12-26 23:30:00',
      resourceId: 'r2',
      title: 'I am not resizable',
      resizable: false,
      groupId: 2,
      groupName: 'Task2'
    },
    {
      id: 3,
      start: '2020-12-19 12:30:00',
      end: '2020-12-20 23:30:00',
      resourceId: 'r3',
      title: 'I am not movable',
      movable: false,
      groupId: 3,
      groupName: 'Task3'
    },
    {
      id: 7,
      start: '2020-12-19 15:40:00',
      end: '2020-12-20 23:30:00',
      resourceId: 'r7',
      title: 'I am exceptional',
      bgColor: '#FA9E95',
      groupId: 4,
      groupName: 'Task4'
    },
    {
      id: 4,
      start: '2020-12-20 14:30:00',
      end: '2020-12-21 23:30:00',
      resourceId: 'r4',
      title: 'I am not start-resizable',
      startResizable: false,
      groupId: 1,
      groupName: 'Task1'
    },
    {
      id: 5,
      start: '2020-12-21 15:30:00',
      end: '2020-12-22 23:30:00',
      resourceId: 'r5',
      title: 'I am not end-resizable',
      endResizable: false,
      groupId: 3,
      groupName: 'Task3'
    },
    {
      id: 9,
      start: '2020-12-21 16:30:00',
      end: '2020-12-21 23:30:00',
      resourceId: 'r1',
      title: 'R1 has many tasks',
      groupId: 4,
      groupName: 'Task4'
    },
    {
      id: 6,
      start: '2020-12-22 15:35:00',
      end: '2020-12-23 23:30:00',
      resourceId: 'r6',
      title: 'I am normal',
      groupId: 1,
      groupName: 'Task1'
    },
    {
      id: 8,
      start: '2020-12-25 15:50:00',
      end: '2020-12-26 23:30:00',
      resourceId: 'r1',
      title: 'I am locked',
      movable: false,
      resizable: false,
      bgColor: 'red',
      groupId: 1,
      groupName: 'Task1'
    },
    {
      id: 10,
      start: '2020-12-26 18:30:00',
      end: '2020-12-26 23:30:00',
      resourceId: 'r2',
      title: 'R2 has many tasks',
      groupId: 4,
      groupName: 'Task4'
    },
    {
      id: 11,
      start: '2020-12-27 18:30:00',
      end: '2020-12-27 23:30:00',
      resourceId: 'r14',
      title: 'R4 has many tasks',
      groupId: 4,
      groupName: 'Task4'
    },
    {
      id: 12,
      start: '2020-12-28 18:30:00',
      end: '2020-12-28 23:30:00',
      resourceId: 'r6',
      title: 'R6 has many tasks',
      groupId: 3,
      groupName: 'Task3'
    }
  ],
  eventsForCustomEventStyle: [
    {
      id: 1,
      start: '2020-12-18 09:30:00',
      end: '2020-12-19 23:30:00',
      resourceId: 'r1',
      title: 'I am finished',
      bgColor: '#D9D9D9',
      type: 1
    },
    {
      id: 2,
      start: '2020-12-18 12:30:00',
      end: '2020-12-26 23:30:00',
      resourceId: 'r2',
      title: 'I am not resizable',
      resizable: false,
      type: 2
    },
    {
      id: 3,
      start: '2020-12-19 12:30:00',
      end: '2020-12-20 23:30:00',
      resourceId: 'r3',
      title: 'I am not movable',
      movable: false,
      type: 3
    },
    {
      id: 4,
      start: '2020-12-19 14:30:00',
      end: '2020-12-20 23:30:00',
      resourceId: 'r4',
      title: 'I am not start-resizable',
      startResizable: false,
      type: 1
    },
    {
      id: 5,
      start: '2020-12-19 15:30:00',
      end: '2020-12-20 23:30:00',
      resourceId: 'r5',
      title: 'I am not end-resizable',
      endResizable: false,
      type: 2
    },
    {
      id: 6,
      start: '2020-12-19 15:35:00',
      end: '2020-12-19 23:30:00',
      resourceId: 'r6',
      title: 'I am normal',
      type: 3
    },
    {
      id: 7,
      start: '2020-12-19 15:40:00',
      end: '2020-12-20 23:30:00',
      resourceId: 'r7',
      title: 'I am exceptional',
      bgColor: '#FA9E95',
      type: 1
    },
    {
      id: 8,
      start: '2020-12-19 15:50:00',
      end: '2020-12-19 23:30:00',
      resourceId: 'r1',
      title: 'I am locked',
      movable: false,
      resizable: false,
      bgColor: 'red',
      type: 2
    },
    {
      id: 9,
      start: '2020-12-19 16:30:00',
      end: '2020-12-27 23:30:00',
      resourceId: 'r1',
      title: 'R1 has many tasks 1',
      type: 3
    },
    {
      id: 10,
      start: '2020-12-20 18:30:00',
      end: '2020-12-20 23:30:00',
      resourceId: 'r1',
      title: 'R1 has many tasks 2',
      type: 1
    },
    {
      id: 11,
      start: '2020-12-21 18:30:00',
      end: '2020-12-22 23:30:00',
      resourceId: 'r1',
      title: 'R1 has many tasks 3',
      type: 2
    },
    {
      id: 12,
      start: '2020-12-23 18:30:00',
      end: '2020-12-27 23:30:00',
      resourceId: 'r1',
      title: 'R1 has many tasks 4',
      type: 3
    }
  ]
};

export default DemoDataCustomers;
