// Types imports
import type { SelectChangeEvent } from "@mui/material/Select";
// Module imports 
import Modal from "@mui/material/Modal";
import { useState, useEffect, SubmitEvent} from "react";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { MenuItem, Box} from "@mui/material";
import Select from "@mui/material/Select";
import { apiCall } from "../service/apiService.ts";
import type {Bucket} from "../types/BucketType.ts";
import type {Tags} from "../types/TagType.ts";
import type {AddTransaction, FormTransactiondata} from "../types/TransactionType.ts";

type AddTransactionProps = {
    onSuccess: () => void;
    closeModal: () => void;
    showAddTransaction: boolean
};
// Styles
import "../styles/transactionModal.css"


const modalStyle = {
  position: "absolute" as const,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  bgcolor: "background.paper", // Accesses theme values automatically
    width: "70%",
    height: "auto",
  border: "2px solid #000",
  boxShadow: 24,
  p: 4, // Represents theme.spacing(4)
  borderRadius: 2,
};


/*
 * Adding transaction will require request to backend for 'To' and 'From' buckets
 * along with avaliable tags for the user.
 * We could have the parent component pass these values or could just make backend request within modal.
 * Request would be relatively lighweight to just grab the tags and buckets
 */
function AddTransacitonModal({onSuccess, closeModal, showAddTransaction}: AddTransactionProps) {
      const today: dayjs.Dayjs = dayjs();
    const [transactionDate, setTransactionDate] = useState(dayjs());
    const [selectedFromBucket, setSelectedFromBucket] = useState("");
    const [selectedToBucket, setSelectedToBucket] = useState("");
    const [transactionDescription, setTransactionDescription] = useState("");
    const [selectedTag, setSelectedTag] = useState([""]);
    const [fromBucketList, setFrombucketList] = useState<Array<Bucket> | null> (null,);
    const [toBucketList, setTobucketList] = useState<Array<Bucket> | null> (null,);
    const [tagList, setTagList] = useState<Array<Tags> | null> (null,);
    const [formdata, setFormData] = useState<FormTransactiondata>({ 
        title: '',
        amount: 0,
        date: today,
        description: '',
        fromBucketName: '',
        toBucketName: '',
        tags: []
    });


    function submit() {
    console.log("Transaction Date: " + transactionDate);
      closeModal();
    }

      const handleSubmit = async (data: FormData) => {
          const payload: AddTransaction = {
              title: formdata.title,
              amount: formdata.amount,
              date: formdata.date,
              description: formdata.description,
              fromBucketName: formdata.fromBucketName,
              toBucketName: formdata.toBucketName,
              tags: formdata.tags
          };
        console.log("Handling submit");
        console.log(JSON.stringify(payload));

          try {

          const prom = await apiCall(
              "http://localhost:8080/api/users/test_user/transactions",
              "POST",
              payload
          );
              onSuccess();
          console.log(prom);

          }
          catch (error) {
              console.log(error);
          }
          finally {
              closeModal()
            console.log("end of submit");
          }


    }


    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    

    // Eventually update to only valid from buckets 
    useEffect(() => {
        if( showAddTransaction==false ){
            return;
        }
        let isMounted = true;
        (async () => {
            const bucketList: Bucket = await apiCall<Bucket>(
                "http://localhost:8080/api/users/test_user/buckets/",
                "GET",
            );
            if(isMounted) setFrombucketList(bucketList)
            console.log(bucketList);
        }) ();
        return () => {
            isMounted = false;
        };
    }, [showAddTransaction]);


    // Eventually update api call to only get TO buckets 
    useEffect(() => {
        if( showAddTransaction==false ){
            return;
        }
        let isMounted = true;
        (async () => {
            const bucketList: Bucket = await apiCall<Bucket>(
                "http://localhost:8080/api/users/test_user/buckets/",
                "GET",
            );
            if(isMounted) setTobucketList(bucketList)
            console.log(bucketList);
        }) ();
        return () => {
            isMounted = false;
        };
    }, [showAddTransaction]);

    useEffect(() => {
        if( showAddTransaction==false) {
            return; 
        }
        let isMounted = true;
        (async () => {
            const tags: Tags = await apiCall<Tags>(
                "http://localhost:8080/api/users/test_user/tags/",
                "GET",
            );
            if(isMounted) setTagList(tags)
            console.log(tags);
        }) ();
        return () => {
            isMounted = false;
        };
    }, [showAddTransaction]);
     
    return (
        <div >
            <Modal
              open={showAddTransaction}
              onClose={closeModal}
            >
          <form action={handleSubmit}>
              <Box sx={modalStyle}>

                  <div className="modalItems">
                      <div>
                          <label htmlFor="title">Title</label>
                            <input type="text" name="title" onChange={handleChange}/>
                          <label htmlFor="amount">
                              Amount
                          </label>
                                <input type="number" name="amount" onChange={handleChange}/>
                        <DatePicker
                          label={"Date"}
                          name="date"
                          defaultValue={today}
                          onChange={(value) => setFormData(prev => ({ ...prev, date: value }))}
                      />
                </div>
                  <div className="descriptionInput">
                        <label htmlFor="description">Description
                        <textarea id="description" name="transactionDescription" 
                            rows={2} cols={33} 
                            onChange={(e) => setFormData(prev => ({...prev, description: e.target.value}))}/>
                        </label>
                    </div>
                    <div>

                        <label htmlFor="select-from-bucket-label">From</label>
                        <Select 
                            labelId="select-from-bucket-label"
                            id="select-from-bucket"
                            value={formdata.fromBucketName}
                            label="From Bucket"
                            onChange={(e: SelectChangeEvent) => {
                                setFormData(prev => ({...prev, fromBucketName: e.target.value as string}))}
                            }
                        >
                            {
                                fromBucketList?.map((bucket) => {
                                    if(bucket!==null){
                                        return(
                                        <MenuItem key={bucket.title} value={bucket.title}>
                                            {bucket.title}
                                        </MenuItem> 
                                        );
                                    }
                                })
                            }
                        </Select>
                        <label htmlFor="select-from-bucket-label">To</label>
                        <Select 
                            labelId="select-to-bucket-label"
                            id="select-to-bucket"
                            value={formdata.toBucketName}
                            label="To Bucket"
                            onChange={(e: SelectChangeEvent) => {
                                setFormData(prev => ({...prev, toBucketName: e.target.value as string}))}
                            }
                        >
                            {
                                toBucketList?.map((bucket) => {
                                    if(bucket!==null){
                                        return(
                                        <MenuItem key={bucket.title} value={bucket.title}>
                                            {bucket.title}
                                        </MenuItem> 
                                        );
                                    }
                                })
                            }
                        </Select>
                    </div>
                    <div>
                        <label htmlFor="select-from-bucket-label">Tags</label>
                        <Select 
                            labelId="select-tag-label"
                            id="select-tag"
                            value={formdata.tags}
                            label="Tags"
                            multiple
                            onChange={(e: SelectChangeEvent) => {
                                    const {
                                        target: {value},
                                    } = e;
                                const tags = typeof value==='string'? value.split(',') : value;
                                    setFormData(prev => ({...prev, tags: tags}))
                                }
                            }
                        >
                            {
                                tagList?.map((tag) => {
                                    if(tag!==null){
                                        return(
                                        <MenuItem key={tag.name} value={tag.name}>
                                            {tag.name}
                                        </MenuItem> 
                                        );
                                    }
                                })
                            }
                        </Select>
                    </div>
                        <div>
                          <button onClick={closeModal}>
                            Cancel
                          </button>
                          <button type="submit">Submit</button>
                        </div>
                </div>
              </Box>
              </form>
            </Modal>
        </div>
    );
}

export default AddTransacitonModal;
