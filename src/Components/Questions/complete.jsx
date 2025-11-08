import { Button } from "@mui/material";
import  { useEffect } from "react";
import { MdOutlineZoomOutMap } from "react-icons/md";
import AudioPlay from "../AudioPlay/AudioPlay";
import { useIntl } from "react-intl";
import { useRouter } from "next/router";
import ImageLoad from "../ImageLoad";

function Boolean({ data, answer, setAnswer, setOpenImg, timeRef }) {
  const { messages } = useIntl();
  const { locale } = useRouter();
  function removeUTags(input) {
    return input.replace(
      /<u>.*?<\/u>/g,
      '<input type="text" style="border-radius:5px;outline: none;border: 1px solid #99999978;padding: 5px 10px;width: 100px;"  className="input inputGet" placeholder="..................." />'
    );
  }

  const sendFn = (data, i, ele) => {
    setAnswer([
      {
        findId: data.id,
        value: [{ ind: i, value: ele }],
        time: `${timeRef.current.hours
          .toString()
          .padStart(2, "0")}:${timeRef.current.minutes
            .toString()
            .padStart(2, "0")}:${timeRef.current.seconds
              .toString()
              .padStart(2, "0")}`,
      },
    ]);
  };

  useEffect(() => {
    function replaceValuesBetweenTags(input, values) {
      let index = 0;

      let outputString = input.replace(/<u>(.*?)<\/u>/g, function (match, p1) {
        let replacedValue = values[index];
        index++;

        return `<u>${replacedValue}</u>`;
      });

      return outputString;
    }
    let values;
    function getValueAndWrap() {
      values = [];
      document.querySelectorAll("input").forEach((ele) => {
        values.push(ele.value.trim());
      });

      setAnswer([
        {
          findId: data.id,
          value: [{ ind: 0, value: replaceValuesBetweenTags(data.from_[0], values) }],
          time: `${timeRef.current.hours
            .toString()
            .padStart(2, "0")}:${timeRef.current.minutes
              .toString()
              .padStart(2, "0")}:${timeRef.current.seconds
                .toString()
                .padStart(2, "0")}`,
        },
      ]);
    }
    document.querySelectorAll("input").forEach((ele) => {
      ele.addEventListener("input", (e) => {
        getValueAndWrap();
      });
    });
  }, [data, timeRef]);

  return (
    <div>
      {data && (
        <div className="mt-5">
          <div className="">
            <h2 className="text-xl ~~ font-semibold ~~ text-[#028585]">
              {messages.QuestionInformation}
            </h2>
        

            <p className="">
              <span className="text-[#028585] capitalize || font-semibold ">
                {messages.Level}:{" "}
              </span>
              <span>
                <span className="text-black">
                  {data.level === "Easy"
                    ? messages.Easy
                    : data.level === "Difficult"
                      ? messages.Difficult
                      : data.level === "Normal"
                        ? messages.Normal
                        : messages.VeryDifficult}
                </span>
              </span>
            </p>
            <p className="mb-5">
              <span className="text-[#028585] capitalize || font-semibold ">
                {messages.Description}:{" "}
              </span>
              <span
                style={{ direction: "ltr" }}
                className="custom"
                dangerouslySetInnerHTML={{ __html: `${data.des}` }}
              ></span>
            </p>
          </div>

          <div className="messageBox || p-4 text-[20px] || font-semibold || text-[#028585]">
            {data.text ? (
              data.text
            ) : data.file &&
              (data.file.includes(".jpg") ||
                data.file.includes(".jpeg") ||
                data.file.includes(".png") ||
                data.file.includes(".gif")) ? (
              <div className="">
                <Button
                  onClick={() => {
                    setOpenImg(data.file);
                  }}
                  variant="contained"
                >
                  <MdOutlineZoomOutMap className="text-2xl" />
                </Button>
                <div className="flex-1 pe-4 || py-4 || select-none || cursor-pointer ">
                  <ImageLoad
                    src={data.file}
                    className="rounded-md || mx-auto || h-[calc(200px-16px*2)]  ||  object-cover"
                    alt={"hero"}
                  />
                </div>
              </div>
            ) : (
              <div className="">
                <div className="w-full" style={{ direction: "ltr" }}>
                  <AudioPlay src={data.file} />
                </div>
              </div>
            )}
          </div>

          <div
            style={{ color: "rgba(0,0,0,.6)" }}
            className="py-4 text-[16px] || font-semibold"
          >
            {messages.ChooseTheCorrectAnswers}
          </div>
          <div className="mb-10">
            {data.from_
              .sort((a, b) => (a === "true" ? -1 : b === "true" ? 1 : 0))
              .map((ele, i) => (
                <div className="" key={i}>
                  {ele.includes(".jpg") ||
                    ele.includes(".jpeg") ||
                    ele.includes(".png") ||
                    ele.includes(".gif") ? (
                    <div
                      className={`
                      h-[200px] || hover:bg-[#00000008] || border-b || border-s || border-e border-[#2224261a] || ps-4 || ${i === 0
                          ? "!rounded-t-md border-t"
                          : data.from_.sort((a, b) =>
                            a === "true" ? -1 : b === "true" ? 1 : 0
                          ).length -
                            1 ===
                            i
                            ? "rounded-b-md"
                            : ""
                        }
                      ${answer[0]?.value?.find((ele) => ele.ind === i)
                          ? "!bg-mainColor/20"
                          : ""
                        }
                      || overflow-hidden || flex || items-center`}
                    >
                      <Button
                        onClick={() => {
                          setOpenImg(process.env.API_URL_IMAGE + ele);
                        }}
                        variant="contained"
                      >
                        <MdOutlineZoomOutMap className="text-2xl" />
                      </Button>
                      <div
                        onClick={() => {
                          sendFn(data, i, ele);
                        }}
                        className="flex-1 pe-4 || py-4 || select-none || cursor-pointer "
                      >
                        <ImageLoad
                          src={process.env.API_URL_IMAGE + ele}
                          className="ms-2 rounded-md || mx-auto || h-[calc(200px-16px*2)]  ||  object-cover"
                          alt={"hero"}
                        />
                      </div>
                    </div>
                  ) : ele.includes(".mp3") ||
                    ele.includes(".wav") ||
                    ele.includes(".ogg") ||
                    ele.includes(".aac") ? (
                    <div
                      className={`
                    || hover:bg-[#00000008] || border-b || border-s || border-e border-[#2224261a]  || ${i === 0
                          ? "!rounded-t-md border-t"
                          : data.from_.sort((a, b) =>
                            a === "true" ? -1 : b === "true" ? 1 : 0
                          ).length -
                            1 ===
                            i
                            ? "rounded-b-md"
                            : ""
                        }
                    ${answer[0]?.value?.find((ele) => ele.ind === i)
                          ? "!bg-mainColor/20"
                          : ""
                        }
                    || overflow-hidden || flex || items-center`}
                    >
                      <div
                        onClick={() => {
                          sendFn(data, i, ele);
                        }}
                        className="flex-1 px-4 || py-4 || gap-2 || flex || select-none || cursor-pointer "
                      >
                        <span className="inline-block "> {i + 1}-</span>{" "}
                        <div className="w-full" style={{ direction: "ltr" }}>
                          <AudioPlay src={process.env.API_URL_IMAGE + ele} />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`
                    ||  || border-b || border-s || border-e border-[#2224261a]  || ${i === 0
                          ? "!rounded-t-md border-t"
                          : data.from_.sort((a, b) =>
                            a === "true" ? -1 : b === "true" ? 1 : 0
                          ).length -
                            1 ===
                            i
                            ? "rounded-b-md"
                            : ""
                        }
                   
                    || overflow-hidden   || flex || items-center`}
                    >
                      <div className="flex-1 px-4 || py-4 || select-none || cursor-pointer ">
                        <div
                          className="getTheValue"
                          dangerouslySetInnerHTML={{ __html: removeUTags(ele) }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>
          <div className=""></div>
        </div>
      )}
    </div>
  );
}

export default Boolean;
